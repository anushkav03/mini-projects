"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { scanShelf, type ScanState } from "./actions";
import { ACCEPTED_TYPES, photoError } from "./limits";
import { ReviewTable } from "./review-table";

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

      {/* Unmounted while scanning, so each result starts with fresh rows. */}
      {!pending && state.status === "done" && <ReviewTable books={state.books} seconds={state.seconds} />}
    </div>
  );
}
