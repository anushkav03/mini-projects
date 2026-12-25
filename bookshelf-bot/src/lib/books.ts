import "server-only";
import { z } from "zod";
import { db } from "./db";

/** Validation for a book from any source (manual form or edited scan row). Both fields required. */
export const bookInput = z.object({
  title: z.string({ error: "Title is required" }).trim().min(1, "Title is required").max(300),
  author: z.string({ error: "Author is required" }).trim().min(1, "Author is required").max(200),
});

export type NewBook = z.infer<typeof bookInput>;

/**
 * Two books are the same if title and author match, ignoring case and spacing.
 * Author may still be null for books saved before it became required.
 */
export function bookKey(title: string, author: string | null | undefined): string {
  const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
  return `${norm(title)}|${norm(author ?? "")}`;
}

/** Every book, newest first. Callers must opt into per-request rendering (await connection()). */
export function listBooks() {
  return db.book.findMany({
    select: { id: true, title: true, author: true },
    orderBy: { createdAt: "desc" },
  });
}

/** Inserts books not already in the library (or repeated in the batch). */
export async function saveNewBooks(books: NewBook[]): Promise<{ saved: number; skipped: number }> {
  // SQLite in Prisma has no case-insensitive mode, so compare in JS. Fine at personal-library size.
  const existing = await db.book.findMany({ select: { title: true, author: true } });
  const seen = new Set(existing.map((b) => bookKey(b.title, b.author)));

  const fresh = books.filter((b) => {
    const key = bookKey(b.title, b.author);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  if (fresh.length > 0) {
    await db.book.createMany({
      data: fresh.map((b) => ({ title: b.title, author: b.author })),
    });
  }
  return { saved: fresh.length, skipped: books.length - fresh.length };
}
