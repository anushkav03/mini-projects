"use client";

import { useActionState } from "react";
import { Button, Input } from "@/components/ui";
import { addBook, type AddBookState } from "./actions";

const initialState: AddBookState = {};

export function AddBookForm() {
  const [state, formAction, pending] = useActionState(addBook, initialState);
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1.5 text-sm font-medium">
          Title
          <Input name="title" required maxLength={300} />
        </label>
        <label className="flex flex-1 flex-col gap-1.5 text-sm font-medium">
          Author
          <Input name="author" required maxLength={200} />
        </label>
        <Button type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add book"}
        </Button>
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
      {state.added && (
        <p role="status" className="text-sm text-accent">
          ✓ Added “{state.added}” to your library.
        </p>
      )}
    </form>
  );
}
