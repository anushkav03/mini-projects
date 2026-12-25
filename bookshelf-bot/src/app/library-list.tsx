"use client";

import { useState } from "react";
import { Button, Input } from "@/components/ui";
import { highlight, matchesBook, searchTerms } from "@/lib/search";
import { ClearLibraryButton } from "./clear-library-button";

type Book = { id: number; title: string; author: string | null };

function Highlighted({ text, terms }: { text: string; terms: string[] }) {
  return highlight(text, terms).map((seg, i) =>
    seg.match ? (
      <mark key={i} className="rounded-sm bg-amber-200/80 px-0.5 text-ink dark:bg-amber-500/30">
        {seg.text}
      </mark>
    ) : (
      seg.text
    ),
  );
}

/** The library list with a search-as-you-type box. Filters in the browser; no server round trip. */
export function LibraryList({ books, initialQuery }: { books: Book[]; initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const terms = searchTerms(query);
  const shown = books.filter((b) => matchesBook(b, terms));

  function search(q: string) {
    setQuery(q);
    // Keep the search in the URL (reload, back and links keep it) without re-rendering on the server.
    window.history.replaceState(null, "", q.trim() ? `/?q=${encodeURIComponent(q)}` : "/");
  }

  const total = `${books.length} ${books.length === 1 ? "book" : "books"}`;

  return (
    <>
      <div className="relative">
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 fill-none stroke-muted"
          strokeWidth={2}
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <Input
          type="search"
          value={query}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && search("")}
          placeholder="Search by title, author or keyword"
          aria-label="Search your library"
          className="py-2.5 pl-9"
        />
      </div>

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted" aria-live="polite">
          {terms.length > 0 ? `${shown.length} of ${total}` : total}
        </p>
        <ClearLibraryButton count={books.length} />
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-line px-4 py-6">
          <p className="text-muted">No books match “{query.trim()}”.</p>
          <Button type="button" variant="secondary" onClick={() => search("")}>
            Clear search
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
          {shown.map((book) => (
            <li
              key={book.id}
              className="flex flex-col px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <span className="font-serif text-base font-medium">
                <Highlighted text={book.title} terms={terms} />
              </span>
              <span className="text-sm text-muted">
                {book.author ? <Highlighted text={book.author} terms={terms} /> : "Unknown author"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
