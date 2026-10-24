"use server";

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
