import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bookshelf Bot",
  description: "Scan your bookshelf and search your books",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <nav className="border-b border-zinc-200 dark:border-zinc-800">
          <div className="mx-auto flex max-w-2xl gap-4 px-4 py-3 text-sm font-medium">
            <Link href="/" className="hover:underline">
              Library
            </Link>
            <Link href="/add" className="hover:underline">
              Add books
            </Link>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
