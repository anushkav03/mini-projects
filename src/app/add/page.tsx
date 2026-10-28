import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { AddBookForm } from "./add-book-form";
import { ScanForm } from "./scan-form";

export const metadata: Metadata = { title: "Add books · Bookshelf Bot" };

export default function AddBooksPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <h1 className="font-serif text-3xl font-semibold">Add books</h1>
      <Card
        title="Scan a shelf"
        description="Upload a photo of your bookshelf. Gemini reads the spines, then you review before saving."
      >
        <ScanForm />
      </Card>
      <Card title="Type one in" description="For a single book, or one the scan missed.">
        <AddBookForm />
      </Card>
    </main>
  );
}
