import type { Metadata } from "next";
import { AddBookForm } from "./add-book-form";
import { ScanForm } from "./scan-form";

export const metadata: Metadata = { title: "Add books · Bookshelf Bot" };

export default function AddBooksPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-4 py-10">
      <h1 className="text-2xl font-semibold">Add books</h1>

      <section className="flex flex-col gap-4">
        <header>
          <h2 className="text-lg font-medium">Scan a shelf</h2>
          <p className="text-sm text-zinc-500">
            Upload a photo of your bookshelf. Gemini reads the spines, then you review before saving.
          </p>
        </header>
        <ScanForm />
      </section>

      <section className="flex flex-col gap-4">
        <header>
          <h2 className="text-lg font-medium">Type one in</h2>
          <p className="text-sm text-zinc-500">For a single book, or one the scan missed.</p>
        </header>
        <AddBookForm />
      </section>
    </main>
  );
}
