"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";

const bookInput = z.object({
  title: z.string().trim().min(1, "Title is required").max(300),
  author: z
    .string()
    .trim()
    .max(200)
    .transform((s) => s || null),
});

export type AddBookState = { error?: string; ok?: boolean };

export async function addBook(
  _prev: AddBookState,
  formData: FormData,
): Promise<AddBookState> {
  const parsed = bookInput.safeParse({
    title: formData.get("title") ?? "",
    author: formData.get("author") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await db.book.create({ data: parsed.data });
  refresh();
  return { ok: true };
}
