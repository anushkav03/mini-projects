import "server-only";
import { ApiError, GoogleGenAI } from "@google/genai";
import { extractionJsonSchema, parseExtraction, type ExtractedBook } from "./extraction";

// Flash-Lite: read 19/19 test spines correctly in ~2s. The full Flash models were
// returning 503/504 (overloaded) when tested on 2026-12-24. Override with GEMINI_MODEL.
export const DEFAULT_MODEL = "gemini-3.5-flash-lite";

const RETRYABLE = new Set([500, 503, 504]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const PROMPT = `You are cataloguing a personal library from a photo of a bookshelf.
List every book in the photo, one entry per physical book, in order (left to right, top to bottom).
- Spines are often vertical or upside down; read them in any orientation.
- Use the title as printed. Drop series numbers, publisher names and logos.
- Give the author only if it is visible in the photo. Never guess or fill it in from memory; use "" when not visible.
- status:
  - "ok" only when you can actually read every word of the title and author in this photo. If you are recognising the book from its colours or design, or filling in words you cannot see, it is not "ok".
  - "unsure" when you can only read part of the title or author, or you are not certain you read them correctly. Give your best reading of the visible part. If part of the spine is obscured, flag as "unsure".
  - "missing" when a book is clearly there but you cannot read its title and author at all. Use "" for title and author, and set hint to where it is and what it looks like (e.g. "red spine, 3rd from left").
- *Do not list the same book twice.*
- If the image is not a bookshelf, return {"books": []}.`;

/** Error with a message that is safe to show the user. */
export class ExtractionError extends Error {}

let client: GoogleGenAI | undefined;
function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not set; add it to .env.local");
    throw new ExtractionError("Gemini isn't configured on the server.");
  }
  return (client ??= new GoogleGenAI({ apiKey }));
}

export async function extractBooks(image: Uint8Array, mimeType: string): Promise<ExtractedBook[]> {
  const ai = getClient();
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  const request = () =>
    ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType, data: Buffer.from(image).toString("base64") } },
            { text: PROMPT },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: extractionJsonSchema,
        temperature: 0,
        httpOptions: { timeout: 60_000 },
      },
    });

  let response;
  try {
    try {
      response = await request();
    } catch (err) {
      // One retry for transient overload; anything else fails fast.
      if (!(err instanceof ApiError && RETRYABLE.has(err.status))) throw err;
      console.warn(`Gemini ${err.status}, retrying once…`);
      await sleep(1500);
      response = await request();
    }
  } catch (err) {
    // Full details go to the server log; the user gets one of three messages.
    console.error(`Gemini request failed (model ${model}):`, err);
    const status = err instanceof ApiError ? err.status : 0;
    if (status === 400) throw new ExtractionError("Couldn't read this photo. Try a different one.");
    if ([401, 403, 404].includes(status)) {
      throw new ExtractionError("Gemini isn't set up correctly (API key or model); see the server log.");
    }
    throw new ExtractionError("Gemini is busy or unreachable. Try again in a moment.");
  }

  // A blocked or truncated reply has no valid JSON, so it fails here too.
  try {
    return parseExtraction(JSON.parse(response.text ?? ""));
  } catch (err) {
    const reason = response.promptFeedback?.blockReason ?? response.candidates?.[0]?.finishReason;
    console.error(`Gemini returned unusable output (${reason}):`, err, response.text?.slice(0, 500));
    throw new ExtractionError("Couldn't read this photo. Try a different one.");
  }
}
