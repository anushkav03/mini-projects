"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { bookInput, saveNewBooks } from "@/lib/books";
import type { ExtractedBook } from "@/lib/extraction";
import { ExtractionError, extractBooks } from "@/lib/gemini";
import { photoError } from "./limits";

export type ScanState =
  | { status: "idle" }
  | { status: "error"; error: string }
  | { status: "done"; books: ExtractedBook[]; seconds: number };

export async function scanShelf(_prev: ScanState, formData: FormData): Promise<ScanState> {
  const invalid = photoError(formData.get("photo"));
  if (invalid) return { status: "error", error: invalid };
  const photo = formData.get("photo") as File;

  const started = performance.now();
  try {
    const books = await extractBooks(new Uint8Array(await photo.arrayBuffer()), photo.type);
    const seconds = Math.round((performance.now() - started) / 100) / 10;
    return { status: "done", books, seconds };
  } catch (err) {
    if (err instanceof ExtractionError) return { status: "error", error: err.message };
    console.error("Unexpected scan failure:", err);
    return { status: "error", error: "Something went wrong. Try again." };
  }
}

const reviewedBooks = z
  .array(bookInput)
  .min(1, "Tick at least one book to save.")
  .max(500);

/** Saves the reviewed rows, then sends the user to the library with a summary. */
export async function saveBooks(rows: unknown): Promise<{ error: string }> {
  const parsed = reviewedBooks.safeParse(rows);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid books" };

  const { saved, skipped } = await saveNewBooks(parsed.data);
  revalidatePath("/", "layout"); // library list and /data shelf
  redirect(`/?saved=${saved}&skipped=${skipped}`);
}

export type AddBookState = { error?: string; added?: string };

/** Manual entry: stays on the page so several books can be typed in a row. */
export async function addBook(_prev: AddBookState, formData: FormData): Promise<AddBookState> {
  const parsed = bookInput.safeParse({
    title: formData.get("title") ?? "",
    author: formData.get("author") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const { saved } = await saveNewBooks([parsed.data]);
  if (saved === 0) return { error: "That book is already in your library." };
  revalidatePath("/", "layout"); // library list and /data shelf
  return { added: parsed.data.title };
}
