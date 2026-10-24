import type { Metadata } from "next";
import { ScanForm } from "./scan-form";

export const metadata: Metadata = { title: "Scan · Bookshelf Bot" };

export default function ScanPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <header>
        <h1 className="text-2xl font-semibold">Scan a shelf</h1>
        <p className="text-sm text-zinc-500">
          Upload a photo of your bookshelf. Spines are read by Gemini; nothing is saved yet.
        </p>
      </header>
      <ScanForm />
    </main>
  );
}
