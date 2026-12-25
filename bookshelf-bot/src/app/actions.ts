"use server";

import { refresh, revalidatePath } from "next/cache";
import { db } from "@/lib/db";

/** Permanently deletes every book. The button asks for confirmation before calling this. */
export async function clearLibrary(): Promise<void> {
  await db.book.deleteMany();
  revalidatePath("/", "layout"); // library list and /data shelf
  refresh();
}
