import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import { NavLinks } from "./nav-links";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], display: "swap", variable: "--font-fraunces" });
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Bookshelf Bot",
  description: "Scan your bookshelf and search your books",
};

function BooksMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6">
      <rect x="3" y="5" width="4" height="15" rx="1" className="fill-accent" />
      <rect x="8" y="3" width="4" height="17" rx="1" className="fill-wood" />
      <rect x="13.5" y="6" width="4" height="14.5" rx="1" transform="rotate(-12 15.5 13)" className="fill-muted" />
      <rect x="2" y="20" width="20" height="1.5" rx="0.75" className="fill-ink" />
    </svg>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-line">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
            <Link
              href="/"
              aria-label="Bookshelf home"
              className="flex shrink-0 items-center gap-2 font-serif text-xl font-semibold"
            >
              <BooksMark />
              {/* Icon only on narrow screens so all three tabs fit. */}
              <span className="hidden sm:inline">Bookshelf</span>
            </Link>
            <NavLinks />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
