"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui";
import { clearLibrary } from "./actions";

export function ClearLibraryButton({ count }: { count: number }) {
  const [pending, startTransition] = useTransition();

  function onClick() {
    const books = `${count} ${count === 1 ? "book" : "books"}`;
    if (!window.confirm(`Delete all ${books} from your library? This can't be undone.`)) return;
    startTransition(() => clearLibrary());
  }

  return (
    <Button type="button" variant="danger" onClick={onClick} disabled={pending}>
      {pending ? "Clearing…" : "Clear library"}
    </Button>
  );
}
