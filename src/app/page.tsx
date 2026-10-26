import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import Link from "next/link";
import { ClearLibraryButton } from "./clear-library-button";
import { SavedBanner } from "./saved-banner";

async function BookList() {
  // Books change on every add, so read them per request, never at prerender time.
  await connection();
  const books = await db.book.findMany({ orderBy: { createdAt: "desc" } });

  if (books.length === 0) {
    return (
      <p className="text-sm text-zinc-500">
        No books yet.{" "}
        <Link href="/add" className="underline">
          Add some
        </Link>
        .
      </p>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">
          {books.length} {books.length === 1 ? "book" : "books"}
        </p>
        <ClearLibraryButton count={books.length} />
      </div>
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

/** Shows the post-scan summary when arriving from /add with ?saved=N&skipped=M. */
async function SavedNotice({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const { saved, skipped } = await searchParams;
  const count = (v: unknown) => (typeof v === "string" && /^\d+$/.test(v) ? Number(v) : null);
  const savedCount = count(saved);
  if (savedCount === null) return null;
  return <SavedBanner saved={savedCount} skipped={count(skipped) ?? 0} />;
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <Suspense fallback={null}>
        <SavedNotice searchParams={searchParams} />
      </Suspense>
      <header>
        <h1 className="text-2xl font-semibold">Bookshelf Bot</h1>
        <p className="text-sm text-zinc-500">Your library</p>
      </header>
      <section className="flex flex-col gap-2">
        <Suspense fallback={<p className="text-sm text-zinc-500">Loading books…</p>}>
          <BookList />
        </Suspense>
      </section>
    </main>
  );
}
