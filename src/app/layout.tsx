import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bookshelf Bot",
  description: "Scan your bookshelf and search your books",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <nav className="border-b border-zinc-200 dark:border-zinc-800">
          <div className="mx-auto flex max-w-2xl gap-4 px-4 py-3 text-sm font-medium">
            <Link href="/" className="hover:underline">
              Library
            </Link>
            <Link href="/scan" className="hover:underline">
              Scan
            </Link>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
