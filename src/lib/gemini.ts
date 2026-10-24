import "server-only";
import { ApiError, FinishReason, GoogleGenAI } from "@google/genai";
import { extractionJsonSchema, parseExtraction, type ExtractedBook } from "./extraction";

// Flash-Lite: read 19/19 test spines correctly in ~2s. The full Flash models were
// returning 503/504 (overloaded) when tested on 2026-12-24. Override with GEMINI_MODEL.
export const DEFAULT_MODEL = "gemini-3.5-flash-lite";

const RETRYABLE = new Set([500, 503, 504]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const PROMPT = `You are cataloguing a personal library from a photo of a bookshelf.
List every book whose title you can read, one entry per physical book.
- Spines are often vertical or upside down; read them in any orientation.
- Use the title as printed. Drop series numbers, publisher names and logos.
- Give the author only if it is visible in the photo. Never guess or fill it in from memory; use "" when not visible.
- confidence: 0.9+ when clearly legible, around 0.5 when partly hidden or blurry, below 0.3 when you are mostly guessing.
- Do not list the same book twice.
- If the image is not a bookshelf or no titles are readable, return {"books": []}.`;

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
    console.error("Gemini request failed:", err);
    if (err instanceof ApiError) {
      if (err.status === 429) throw new ExtractionError("Gemini is rate-limiting us. Try again in a moment.");
      if (err.status === 400) throw new ExtractionError("Gemini couldn't process this image.");
      if (err.status === 401 || err.status === 403) throw new ExtractionError("Gemini rejected the API key.");
      if (err.status === 404) {
        console.error(`Model "${model}" is unavailable; set GEMINI_MODEL to a current model.`);
        throw new ExtractionError("The configured Gemini model isn't available.");
      }
      if (RETRYABLE.has(err.status)) throw new ExtractionError("Gemini is overloaded right now. Try again in a moment.");
    }
    throw new ExtractionError("Couldn't reach Gemini. Try again in a moment.");
  }

  const candidate = response.candidates?.[0];
  if (response.promptFeedback?.blockReason || (candidate && candidate.finishReason !== FinishReason.STOP)) {
    console.error("Gemini did not finish:", response.promptFeedback?.blockReason ?? candidate?.finishReason);
    throw new ExtractionError("Couldn't read this photo. Try a different one.");
  }

  try {
    return parseExtraction(JSON.parse(response.text ?? ""));
  } catch (err) {
    console.error("Gemini returned unexpected output:", err, response.text?.slice(0, 500));
    throw new ExtractionError("Couldn't read this photo. Try a different one.");
  }
}
