import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listBooks } from "@/lib/books";
import { Bookshelf } from "./bookshelf";

export const metadata: Metadata = { title: "Data · Bookshelf Bot" };

async function Shelf() {
  // Books change on every add, so read them per request, never at prerender time.
  await connection();
  const books = await listBooks();
  return (
    <>
      {books.length > 0 && (
        <p className="text-sm text-muted">
          {books.length} {books.length === 1 ? "book" : "books"} · hover or tap a spine for details
        </p>
      )}
      <Bookshelf books={books} />
    </>
  );
}

export default function DataPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-10">
      <header>
        <h1 className="font-serif text-3xl font-semibold">Data</h1>
        <p className="mt-1 text-sm text-muted">Your library as spines on a shelf.</p>
      </header>
      <section className="flex flex-col gap-6">
        <Suspense fallback={<p className="text-sm text-muted">Dusting the shelves…</p>}>
          <Shelf />
        </Suspense>
      </section>
    </main>
  );
}
