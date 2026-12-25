import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { listBooks } from "@/lib/books";
import { buttonClass } from "@/components/ui";
import { LibraryList } from "./library-list";
import { SavedBanner } from "./saved-banner";

async function BookList({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  // Books change on every add, so read them per request, never at prerender time.
  await connection();
  const [books, { q }] = await Promise.all([listBooks(), searchParams]);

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

  // ?q= opens the page already filtered (search is kept in the URL as you type).
  return <LibraryList books={books} initialQuery={typeof q === "string" ? q : ""} />;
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
          <BookList searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
