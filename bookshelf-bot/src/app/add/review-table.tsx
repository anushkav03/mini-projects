"use client";

import { useState, useTransition } from "react";
import type { BookStatus, ExtractedBook } from "@/lib/extraction";
import { Button, Input } from "@/components/ui";
import { saveBooks } from "./actions";

type Row = {
  include: boolean;
  title: string;
  author: string;
  status: BookStatus;
  hint: string | null;
};

const FLAGS: Record<BookStatus, { color: string; label: string }> = {
  ok: {
    color: "text-emerald-600 dark:text-emerald-400",
    label: "Read clearly",
  },
  unsure: { color: "text-amber-500", label: "Unsure: check this one" },
  missing: {
    color: "text-red-600 dark:text-red-400",
    label: "Couldn't read the title",
  },
};

export function ReviewTable({
  books,
  seconds,
}: {
  books: ExtractedBook[];
  seconds: number;
}) {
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
    return (
      <p className="text-sm text-muted">
        No books found. Try a closer, well-lit shot of the spines.
      </p>
    );
  }

  const update = (i: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const selected = rows.filter((r) => r.include);
  // Dim the text of unticked rows, but never the flag.
  const dim = (r: Row) => (r.include ? "" : "opacity-50");
  // A ticked row can't be saved with a blank title or author; outline those fields in red.
  const invalid = (r: Row, value: string) => r.include && !value.trim();

  function save() {
    if (selected.some((r) => !r.title.trim() || !r.author.trim())) {
      return setError(
        "Every ticked book needs a title and an author. Fill in the red boxes or untick those rows.",
      );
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
      <p className="text-sm text-muted">
        Found {books.length} {books.length === 1 ? "book" : "books"} in{" "}
        {seconds}s. Check the yellow and red flags, fix anything wrong, tick
        what you want, then save.
      </p>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper text-muted">
            <tr className="border-b border-line">
              <th className="w-10 py-2 pl-3">
                <span className="sr-only">Save</span>
              </th>
              <th className="py-2 font-medium">Title</th>
              <th className="py-2 font-medium">Author</th>
              <th className="py-2 text-center font-medium">Flag</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="py-2 pl-3">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-accent"
                    checked={r.include}
                    disabled={pending}
                    onChange={(e) => update(i, { include: e.target.checked })}
                    aria-label={`Save ${r.title || "this book"}`}
                  />
                </td>
                <td className={`py-2 pr-2 ${dim(r)}`}>
                  <Input
                    value={r.title}
                    placeholder={
                      r.status === "missing"
                        ? (r.hint ?? "Unreadable; type the title")
                        : undefined
                    }
                    maxLength={300}
                    disabled={pending}
                    onChange={(e) => update(i, { title: e.target.value })}
                    aria-label="Title"
                    invalid={invalid(r, r.title)}
                    className="py-1.5"
                  />
                </td>
                <td className={`py-2 pr-2 ${dim(r)}`}>
                  <Input
                    value={r.author}
                    maxLength={200}
                    placeholder="Author (required)"
                    disabled={pending}
                    onChange={(e) => update(i, { author: e.target.value })}
                    aria-label="Author"
                    invalid={invalid(r, r.author)}
                    className="py-1.5"
                  />
                </td>
                <td
                  className={`py-2 pr-3 text-center text-lg ${FLAGS[r.status].color}`}
                  title={FLAGS[r.status].label}
                >
                  <span aria-hidden>⚑</span>
                  <span className="sr-only">{FLAGS[r.status].label}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          onClick={save}
          disabled={pending || selected.length === 0}
        >
          {pending
            ? "Saving…"
            : `Save ${selected.length} ${selected.length === 1 ? "book" : "books"}`}
        </Button>
        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
