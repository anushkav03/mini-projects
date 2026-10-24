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

// Collapse whitespace, cap length; empty becomes null.
const text = (max: number) =>
  z
    .string()
    .nullish()
    .transform((s) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, max) || null);

const book = z.object({
  title: text(300),
  author: text(200),
  // Bad values become 0; otherwise clamp to 0–1, two decimals.
  confidence: z.coerce
    .number()
    .catch(0)
    .transform((n) => Math.round(Math.min(1, Math.max(0, n)) * 100) / 100),
});

export type ExtractedBook = { title: string; author: string | null; confidence: number };

/** Validates and normalizes Gemini's JSON. Throws on anything structurally wrong. */
export function parseExtraction(json: unknown): ExtractedBook[] {
  const { books } = z.object({ books: z.array(book) }).parse(json);
  // Drop untitled entries and repeats (models occasionally list a spine twice).
  const seen = new Set<string>();
  return books.filter((b): b is ExtractedBook => {
    const key = `${b.title}|${b.author}`.toLowerCase();
    if (!b.title || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
