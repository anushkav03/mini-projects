"use server";

import type { ExtractedBook } from "@/lib/extraction";
import { ExtractionError, extractBooks } from "@/lib/gemini";
import { ACCEPTED_TYPES, MAX_UPLOAD_BYTES } from "./limits";

export type ScanState =
  | { status: "idle" }
  | { status: "error"; error: string }
  | { status: "done"; books: ExtractedBook[]; seconds: number };

export async function scanShelf(_prev: ScanState, formData: FormData): Promise<ScanState> {
  const photo = formData.get("photo");
  if (!(photo instanceof File) || photo.size === 0) {
    return { status: "error", error: "Choose a photo first." };
  }
  if (!ACCEPTED_TYPES.includes(photo.type)) {
    return { status: "error", error: "Use a JPEG, PNG, WebP or HEIC image." };
  }
  if (photo.size > MAX_UPLOAD_BYTES) {
    return { status: "error", error: "That photo is too large (max 8 MB)." };
  }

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
