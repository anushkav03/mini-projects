"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { scanShelf, type ScanState } from "./actions";
import { ACCEPTED_TYPES, photoError } from "./limits";
import { ReviewTable } from "./review-table";

const initialState: ScanState = { status: "idle" };

export function ScanForm() {
  const [state, formAction, pending] = useActionState(scanShelf, initialState);
  const [preview, setPreview] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  function choose(file: File | undefined) {
    setPreview(file ? URL.createObjectURL(file) : null);
    setClientError(null);
  }

  // A dropped file goes into the real <input>, so form submission works exactly as if it was picked.
  function onDrop(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (!file || !inputRef.current) return;
    const dt = new DataTransfer();
    dt.items.add(file);
    inputRef.current.files = dt.files;
    choose(file);
  }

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
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`relative flex min-h-44 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
            dragging ? "border-accent bg-accent-soft" : "border-line hover:border-accent/60 hover:bg-paper"
          } ${pending ? "animate-pulse" : ""}`}
        >
          <input
            ref={inputRef}
            type="file"
            name="photo"
            accept={ACCEPTED_TYPES.join(",")}
            required
            disabled={pending}
            onChange={(e) => choose(e.target.files?.[0])}
            className="sr-only"
          />
          {preview ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
              <img src={preview} alt="Selected bookshelf" className="max-h-72 w-full rounded-lg object-contain" />
              <span className="text-xs text-muted underline">Change photo</span>
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" aria-hidden className="h-8 w-8 fill-none stroke-muted" strokeWidth={1.5}>
                <path d="M4 16.5V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1.5M12 15V4m0 0L8 8m4-4 4 4" />
              </svg>
              <span className="font-medium">Drop a shelf photo here, or click to choose</span>
              <span className="text-xs text-muted">JPEG, PNG, WebP or HEIC, up to 14 MB</span>
            </>
          )}
        </label>
        <Button type="submit" disabled={pending} className="self-end">
          {pending ? "Reading spines…" : "Scan photo"}
        </Button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {/* Unmounted while scanning, so each result starts with fresh rows. */}
      {!pending && state.status === "done" && <ReviewTable books={state.books} seconds={state.seconds} />}
    </div>
  );
}
