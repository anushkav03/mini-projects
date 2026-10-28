import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { listBooks } from "@/lib/books";
import { buttonClass } from "@/components/ui";
import { ClearLibraryButton } from "./clear-library-button";
import { SavedBanner } from "./saved-banner";

async function BookList() {
  // Books change on every add, so read them per request, never at prerender time.
  await connection();
  const books = await listBooks();

  if (books.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 py-6">
        <p className="text-muted">Your library is empty.</p>
        <Link href="/add" className={buttonClass("primary")}>
          Add books
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted">
          {books.length} {books.length === 1 ? "book" : "books"}
        </p>
        <ClearLibraryButton count={books.length} />
      </div>
      <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
        {books.map((book) => (
          <li key={book.id} className="flex flex-col px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <span className="font-serif text-base font-medium">{book.title}</span>
            <span className="text-sm text-muted">{book.author ?? "Unknown author"}</span>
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
      <h1 className="font-serif text-3xl font-semibold">Your library</h1>
      <section className="flex flex-col gap-6">
        <Suspense fallback={<p className="text-sm text-muted">Loading books…</p>}>
          <BookList />
        </Suspense>
      </section>
    </main>
  );
}
