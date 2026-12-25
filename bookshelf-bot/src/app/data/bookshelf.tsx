import Link from "next/link";
import { buttonClass } from "@/components/ui";

type ShelfBook = { id: number; title: string; author: string | null };

// Muted book-cloth colours; all dark enough for cream text.
const CLOTH = [
  "#7b2d26", // oxblood
  "#24365c", // navy
  "#2f4f3a", // forest
  "#8a6420", // ochre
  "#4a5562", // slate
  "#5b3557", // plum
  "#1f5a5e", // teal
  "#8c4a2a", // rust
  "#5a5f2e", // olive
  "#33302d", // charcoal
];

// Each row is exactly ROW px tall: a SLOT-tall space the spines stand in, then a BOARD-px shelf.
const SLOT = 248;
const BOARD = 12;
const ROW = SLOT + BOARD;

/** FNV-1a: a small, stable string hash so a book always gets the same spine. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function spineStyle(book: ShelfBook) {
  const h = hash(`${book.title}|${book.author ?? ""}`.toLowerCase());
  return {
    backgroundColor: CLOTH[h % CLOTH.length],
    height: 180 + ((h >>> 8) % 61), // 180–240px
    width: Math.min(56, Math.max(34, 26 + book.title.length * 0.7)), // longer title, thicker spine
  };
}

// Wood board at the bottom of every row, however many rows the spines wrap into.
const shelfBackground = {
  backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${SLOT}px, var(--wood) ${SLOT}px ${SLOT + 3}px, var(--wood-dark) ${SLOT + 3}px ${ROW}px)`,
};

export function Bookshelf({ books }: { books: ShelfBook[] }) {
  if (books.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <div className="h-3 w-64 rounded-sm bg-wood shadow-[0_6px_0_-2px_var(--wood-dark)]" aria-hidden />
        <p className="font-serif text-lg">Your shelf is empty</p>
        <Link href="/add" className={buttonClass("primary")}>
          Add books
        </Link>
      </div>
    );
  }

  return (
    <ul className="flex flex-wrap items-end gap-x-1 px-2" style={shelfBackground}>
      {books.map((book) => {
        const author = book.author ?? "Unknown author";
        const style = spineStyle(book);
        return (
          <li
            key={book.id}
            tabIndex={0}
            aria-label={`${book.title} by ${author}`}
            className="group relative flex items-end outline-none"
            style={{ height: SLOT, marginBottom: BOARD }}
          >
            <div
              className="relative flex justify-center overflow-hidden rounded-t-[3px] py-4 shadow-[inset_-3px_0_0_rgba(0,0,0,0.25),inset_2px_0_0_rgba(255,255,255,0.12)] transition-transform duration-150 group-hover:-translate-y-2 group-focus:-translate-y-2 group-focus-visible:ring-2 group-focus-visible:ring-accent"
              style={style}
            >
              {/* Decorative bands near the top and bottom, like cloth-bound spines. */}
              <span aria-hidden className="absolute inset-x-0 top-2 h-px bg-amber-100/40" />
              <span aria-hidden className="absolute inset-x-0 bottom-2 h-px bg-amber-100/40" />
              <span
                aria-hidden
                className="rotate-180 overflow-hidden text-ellipsis whitespace-nowrap font-serif text-[13px] leading-none font-medium tracking-wide text-amber-50 [writing-mode:vertical-rl]"
              >
                {book.title}
              </span>
            </div>
            {/* Hover / focus label with the full title and author. */}
            <div
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 w-max max-w-56 -translate-x-1/2 rounded-lg bg-ink px-3 py-2 text-xs text-paper opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus:opacity-100"
            >
              <span className="font-serif text-sm font-semibold">{book.title}</span>
              <span className="block text-paper/75">{author}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
