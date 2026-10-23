import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { AddBookForm } from "./add-book-form";

async function BookList() {
  // Books change on every add, so read them per request, never at prerender time.
  await connection();
  const books = await db.book.findMany({ orderBy: { createdAt: "desc" } });

  if (books.length === 0) {
    return <p className="text-sm text-zinc-500">No books yet. Add one above.</p>;
  }

  return (
    <>
      <p className="text-sm text-zinc-500">
        {books.length} {books.length === 1 ? "book" : "books"}
      </p>
      <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {books.map((book) => (
          <li key={book.id} className="py-3">
            <p className="font-medium">{book.title}</p>
            <p className="text-sm text-zinc-500">{book.author ?? "Unknown author"}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <header>
        <h1 className="text-2xl font-semibold">Bookshelf Bot</h1>
        <p className="text-sm text-zinc-500">Your library</p>
      </header>
      <AddBookForm />
      <section className="flex flex-col gap-2">
        <Suspense fallback={<p className="text-sm text-zinc-500">Loading books…</p>}>
          <BookList />
        </Suspense>
      </section>
    </main>
  );
}
