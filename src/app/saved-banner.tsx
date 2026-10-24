"use client";

import { useEffect, useState } from "react";

const books = (n: number) => `${n} ${n === 1 ? "book" : "books"}`;

/** One-time "Saved N books" notice shown after saving a scan. */
export function SavedBanner({ saved, skipped }: { saved: number; skipped: number }) {
  const [open, setOpen] = useState(true);

  // Drop ?saved=…&skipped=… so a reload doesn't show the banner again.
  useEffect(() => window.history.replaceState(null, "", "/"), []);

  if (!open) return null;
  return (
    <div
      role="status"
      className="flex items-center justify-between rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100"
    >
      <span>
        ✓ Saved {books(saved)}
        {skipped > 0 && ` · ${skipped} already in your library`}
      </span>
      <button type="button" onClick={() => setOpen(false)} aria-label="Dismiss" className="px-1">
        ✕
      </button>
    </div>
  );
}
