import { z } from "zod";

/**
 * How well Gemini could read a book:
 * - ok: title (and author, if given) read clearly
 * - unsure: partly readable, or a guess the user should check
 * - missing: a book is there but its title can't be read at all
 */
export const BOOK_STATUSES = ["ok", "unsure", "missing"] as const;
export type BookStatus = (typeof BOOK_STATUSES)[number];

/**
 * Shape we ask Gemini to return. Kept deliberately flat and nullable-free
 * (unknown = "") because structured-output schema support varies by model.
 */
export const extractionJsonSchema = {
  type: "object",
  properties: {
    books: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "Book title as printed on the spine or cover; empty string if status is missing",
          },
          author: {
            type: "string",
            description: "Author name if visible on the spine/cover, otherwise empty string",
          },
          status: {
            type: "string",
            enum: [...BOOK_STATUSES],
            description:
              "ok = read clearly; unsure = only partly readable or not certain; missing = a book is visible but its title cannot be read at all",
          },
          hint: {
            type: "string",
            description:
              "For missing books only: where it is and what it looks like (e.g. 'red spine, 3rd from left'); otherwise empty string",
          },
        },
        required: ["title", "author", "status", "hint"],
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
  // An unrecognised status is treated as "unsure" so the user checks it.
  status: z.enum(BOOK_STATUSES).catch("unsure"),
  hint: text(200),
});

export type ExtractedBook = {
  title: string; // "" only when status is "missing"
  author: string | null;
  status: BookStatus;
  hint: string | null; // only set for missing books
};

/** Validates and normalizes Gemini's JSON. Throws on anything structurally wrong. */
export function parseExtraction(json: unknown): ExtractedBook[] {
  const { books } = z.object({ books: z.array(book) }).parse(json);
  const seen = new Set<string>();
  const out: ExtractedBook[] = [];
  for (const b of books) {
    // No title at all → missing, whatever the model said.
    if (!b.title) {
      out.push({ title: "", author: b.author, status: "missing", hint: b.hint });
      continue;
    }
    // Drop repeats (models occasionally list a spine twice). Missing books are never merged.
    const key = `${b.title}|${b.author}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    // "missing" but with some title text is a partial read: keep the guess, flag it unsure.
    const status = b.status === "missing" ? "unsure" : b.status;
    out.push({ title: b.title, author: b.author, status, hint: null });
  }
  return out;
}
