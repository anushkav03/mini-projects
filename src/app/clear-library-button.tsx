"use client";

import { useTransition } from "react";
import { clearLibrary } from "./actions";

export function ClearLibraryButton({ count }: { count: number }) {
  const [pending, startTransition] = useTransition();

  function onClick() {
    const books = `${count} ${count === 1 ? "book" : "books"}`;
    if (!window.confirm(`Delete all ${books} from your library? This can't be undone.`)) return;
    startTransition(() => clearLibrary());
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className="rounded-md border border-red-300 px-3 py-1 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
    >
      {pending ? "Clearing…" : "Clear library"}
    </button>
  );
}
