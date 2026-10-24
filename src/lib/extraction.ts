import { z } from "zod";

/**
 * Shape we ask Gemini to return. Kept deliberately flat and nullable-free
 * (unknown author = "") because structured-output schema support varies by model.
 */
export const extractionJsonSchema = {
  type: "object",
  properties: {
    books: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string", description: "Book title as printed on the spine or cover" },
          author: {
            type: "string",
            description: "Author name if visible on the spine/cover, otherwise empty string",
          },
          confidence: {
            type: "number",
            description: "0 to 1: how sure you are that title (and author, if given) are read correctly",
          },
        },
        required: ["title", "author", "confidence"],
      },
    },
  },
  required: ["books"],
} as const;

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

const rawBook = z.object({
  title: z.string().transform(clean),
  author: z
    .string()
    .nullish()
    .transform((s) => (s ? clean(s) : "")),
  confidence: z.coerce.number().catch(0),
});

export type ExtractedBook = { title: string; author: string | null; confidence: number };

/** Validates and normalizes Gemini's JSON. Throws on anything structurally wrong. */
export function parseExtraction(json: unknown): ExtractedBook[] {
  const { books } = z.object({ books: z.array(rawBook) }).parse(json);
  const seen = new Set<string>();
  const out: ExtractedBook[] = [];
  for (const b of books) {
    const title = b.title.slice(0, 300);
    if (!title) continue;
    const author = b.author.slice(0, 200) || null;
    // Models occasionally list the same spine twice.
    const key = `${title.toLowerCase()}|${(author ?? "").toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const confidence = Number.isFinite(b.confidence) ? Math.min(1, Math.max(0, b.confidence)) : 0;
    out.push({ title, author, confidence: Math.round(confidence * 100) / 100 });
  }
  return out;
}
