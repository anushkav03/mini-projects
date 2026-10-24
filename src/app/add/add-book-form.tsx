"use client";

import { useActionState } from "react";
import { addBook, type AddBookState } from "./actions";

const initialState: AddBookState = {};

export function AddBookForm() {
  const [state, formAction, pending] = useActionState(addBook, initialState);
  return (
    <form
      action={formAction}
      className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 sm:flex-row sm:items-end dark:border-zinc-800"
    >
      <label className="flex flex-1 flex-col gap-1 text-sm">
        Title
        <input
          name="title"
          required
          maxLength={300}
          className="rounded-md border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
        />
      </label>
      <label className="flex flex-1 flex-col gap-1 text-sm">
        Author <span className="sr-only">(optional)</span>
        <input
          name="author"
          maxLength={200}
          placeholder="Optional"
          className="rounded-md border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {pending ? "Adding…" : "Add book"}
      </button>
      {state.error && (
        <p role="alert" className="text-sm text-red-600 sm:basis-full">
          {state.error}
        </p>
      )}
      {state.added && (
        <p role="status" className="text-sm text-emerald-700 sm:basis-full dark:text-emerald-400">
          ✓ Added “{state.added}” to your library.
        </p>
      )}
    </form>
  );
}
