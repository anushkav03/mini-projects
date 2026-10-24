"use client";

import { useState, useTransition } from "react";
import type { ExtractedBook } from "@/lib/extraction";
import { saveBooks } from "./actions";
import { LOW_CONFIDENCE } from "./limits";

type Row = { include: boolean; title: string; author: string; confidence: number };

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-transparent px-2 py-1 disabled:opacity-50 dark:border-zinc-700";

export function ReviewTable({ books, seconds }: { books: ExtractedBook[]; seconds: number }) {
  // Rows never reorder, so the array index is a stable key. The parent remounts this per scan.
  const [rows, setRows] = useState<Row[]>(() =>
    books.map((b) => ({
      include: b.confidence >= LOW_CONFIDENCE,
      title: b.title,
      author: b.author ?? "",
      confidence: b.confidence,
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

  function save() {
    if (selected.some((r) => !r.title.trim())) {
      return setError("Every ticked book needs a title.");
    }
    setError(null);
    startTransition(async () => {
      // On success the action redirects to the library; it only returns on failure.
      const result = await saveBooks(
        selected.map(({ title, author, confidence }) => ({ title, author, confidence })),
      );
      if (result?.error) setError(result.error);
    });
  }

  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm text-zinc-500">
        Found {books.length} {books.length === 1 ? "book" : "books"} in {seconds}s. Fix anything wrong, untick
        what you don&apos;t want, then save.
      </p>
      <table className="w-full text-left text-sm">
        <thead className="text-zinc-500">
          <tr className="border-b border-zinc-200 dark:border-zinc-800">
            <th className="w-8 py-2">
              <span className="sr-only">Save</span>
            </th>
            <th className="py-2 font-medium">Title</th>
            <th className="py-2 font-medium">Author</th>
            <th className="py-2 text-right font-medium">Confidence</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {rows.map((r, i) => (
            <tr key={i} className={r.include ? "" : "opacity-50"}>
              <td className="py-2">
                <input
                  type="checkbox"
                  checked={r.include}
                  disabled={pending}
                  onChange={(e) => update(i, { include: e.target.checked })}
                  aria-label={`Save ${r.title || "this book"}`}
                />
              </td>
              <td className="py-2 pr-2">
                <input
                  value={r.title}
                  maxLength={300}
                  disabled={pending}
                  onChange={(e) => update(i, { title: e.target.value })}
                  aria-label="Title"
                  className={inputClass}
                />
              </td>
              <td className="py-2 pr-2">
                <input
                  value={r.author}
                  maxLength={200}
                  placeholder="Unknown"
                  disabled={pending}
                  onChange={(e) => update(i, { author: e.target.value })}
                  aria-label="Author"
                  className={inputClass}
                />
              </td>
              <td
                className={`py-2 text-right tabular-nums ${r.confidence < LOW_CONFIDENCE ? "text-amber-600" : ""}`}
              >
                {Math.round(r.confidence * 100)}%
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
