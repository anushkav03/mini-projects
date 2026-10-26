"use client";

import { useState, useTransition } from "react";
import type { BookStatus, ExtractedBook } from "@/lib/extraction";
import { saveBooks } from "./actions";

type Row = { include: boolean; title: string; author: string; status: BookStatus; hint: string | null };

const FLAGS: Record<BookStatus, { color: string; label: string }> = {
  ok: { color: "text-emerald-600", label: "Read clearly" },
  unsure: { color: "text-amber-500", label: "Unsure: check this one" },
  missing: { color: "text-red-600", label: "Couldn't read the title" },
};

const inputClass = "w-full rounded-md border bg-transparent px-2 py-1 disabled:opacity-50";

export function ReviewTable({ books, seconds }: { books: ExtractedBook[]; seconds: number }) {
  // Rows never reorder, so the array index is a stable key. The parent remounts this per scan.
  const [rows, setRows] = useState<Row[]>(() =>
    books.map((b) => ({
      // Only clearly-read books start ticked; flagged ones need a look first.
      include: b.status === "ok",
      title: b.title,
      author: b.author ?? "",
      status: b.status,
      hint: b.hint,
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (books.length === 0) {
    return <p className="text-sm text-zinc-500">No books found. Try a closer, well-lit shot of the spines.</p>;
  }

  const update = (i: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const selected = rows.filter((r) => r.include);
  // Dim the text of unticked rows, but never the flag.
  const dim = (r: Row) => (r.include ? "" : "opacity-50");
  // A ticked row can't be saved with a blank title or author; outline those fields in red.
  const border = (r: Row, value: string) =>
    r.include && !value.trim() ? "border-red-500" : "border-zinc-300 dark:border-zinc-700";

  function save() {
    if (selected.some((r) => !r.title.trim() || !r.author.trim())) {
      return setError("Every ticked book needs a title and an author. Fill in the red boxes or untick those rows.");
    }
    setError(null);
    startTransition(async () => {
      // On success the action redirects to the library; it only returns on failure.
      const result = await saveBooks(
        selected.map(({ title, author }) => ({ title, author })),
      );
      if (result?.error) setError(result.error);
    });
  }

  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm text-zinc-500">
        Found {books.length} {books.length === 1 ? "book" : "books"} in {seconds}s. Check the yellow and red
        flags, fix anything wrong, tick what you want, then save.
      </p>
      <table className="w-full text-left text-sm">
        <thead className="text-zinc-500">
          <tr className="border-b border-zinc-200 dark:border-zinc-800">
            <th className="w-8 py-2">
              <span className="sr-only">Save</span>
            </th>
            <th className="py-2 font-medium">Title</th>
            <th className="py-2 font-medium">Author</th>
            <th className="py-2 text-center font-medium">Flag</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="py-2">
                <input
                  type="checkbox"
                  checked={r.include}
                  disabled={pending}
                  onChange={(e) => update(i, { include: e.target.checked })}
                  aria-label={`Save ${r.title || "this book"}`}
                />
              </td>
              <td className={`py-2 pr-2 ${dim(r)}`}>
                <input
                  value={r.title}
                  placeholder={r.status === "missing" ? (r.hint ?? "Unreadable; type the title") : undefined}
                  maxLength={300}
                  disabled={pending}
                  onChange={(e) => update(i, { title: e.target.value })}
                  aria-label="Title"
                  className={`${inputClass} ${border(r, r.title)}`}
                />
              </td>
              <td className={`py-2 pr-2 ${dim(r)}`}>
                <input
                  value={r.author}
                  maxLength={200}
                  placeholder="Author (required)"
                  disabled={pending}
                  onChange={(e) => update(i, { author: e.target.value })}
                  aria-label="Author"
                  className={`${inputClass} ${border(r, r.author)}`}
                />
              </td>
              <td className={`py-2 text-center text-lg ${FLAGS[r.status].color}`} title={FLAGS[r.status].label}>
                <span aria-hidden>⚑</span>
                <span className="sr-only">{FLAGS[r.status].label}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={pending || selected.length === 0}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {pending ? "Saving…" : `Save ${selected.length} ${selected.length === 1 ? "book" : "books"}`}
        </button>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
