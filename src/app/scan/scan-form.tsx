"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import type { ExtractedBook } from "@/lib/extraction";
import { scanShelf, type ScanState } from "./actions";
import { ACCEPTED_TYPES, photoError } from "./limits";

const initialState: ScanState = { status: "idle" };

export function ScanForm() {
  const [state, formAction, pending] = useActionState(scanShelf, initialState);
  const [preview, setPreview] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  // Check type/size before uploading so an oversized photo never hits the server's body limit.
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const invalid = photoError(fd.get("photo"));
    setClientError(invalid);
    if (!invalid) startTransition(() => formAction(fd));
  }

  const error = clientError ?? (state.status === "error" ? state.error : null);

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 sm:flex-row sm:items-end dark:border-zinc-800"
      >
        <label className="flex flex-1 flex-col gap-1 text-sm">
          Bookshelf photo
          <input
            type="file"
            name="photo"
            accept={ACCEPTED_TYPES.join(",")}
            required
            disabled={pending}
            onChange={(e) => {
              const f = e.target.files?.[0];
              setPreview(f ? URL.createObjectURL(f) : null);
              setClientError(null);
            }}
            className="text-sm file:mr-3 file:rounded-md file:border-0 file:bg-zinc-100 file:px-3 file:py-2 dark:file:bg-zinc-800"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {pending ? "Reading spines…" : "Scan"}
        </button>
      </form>

      {preview && (
        // eslint-disable-next-line @next/next/no-img-element -- local blob preview
        <img src={preview} alt="Selected bookshelf" className="max-h-72 w-full rounded-lg object-contain" />
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {!pending && state.status === "done" && <Results books={state.books} seconds={state.seconds} />}
    </div>
  );
}

function Results({ books, seconds }: { books: ExtractedBook[]; seconds: number }) {
  if (books.length === 0) {
    return <p className="text-sm text-zinc-500">No books found. Try a closer, well-lit shot of the spines.</p>;
  }
  return (
    <section className="flex flex-col gap-2">
      <p className="text-sm text-zinc-500">
        Found {books.length} {books.length === 1 ? "book" : "books"} in {seconds}s. Not saved yet.
      </p>
      <table className="w-full text-left text-sm">
        <thead className="text-zinc-500">
          <tr className="border-b border-zinc-200 dark:border-zinc-800">
            <th className="py-2 font-medium">Title</th>
            <th className="py-2 font-medium">Author</th>
            <th className="py-2 text-right font-medium">Confidence</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {books.map((b) => (
            <tr key={`${b.title}|${b.author}`}>
              <td className="py-2 pr-3 font-medium">{b.title}</td>
              <td className="py-2 pr-3">{b.author ?? <span className="text-zinc-400">Unknown</span>}</td>
              <td className={`py-2 text-right tabular-nums ${b.confidence < 0.6 ? "text-amber-600" : ""}`}>
                {Math.round(b.confidence * 100)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
