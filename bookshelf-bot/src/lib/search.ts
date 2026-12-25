/**
 * Library search: every word of the query must appear in the book's title or author.
 * Matching ignores case, accents ("bernieres" finds "Bernières") and punctuation
 * ("arent" finds "Aren't"). Pure functions, so they run in the browser and in tests.
 */

type Searchable = { title: string; author: string | null };

/** One original character → its searchable form: lowercase, no accents, letters/digits/spaces only. */
function fold(ch: string): string {
  return ch
    .normalize("NFKD")
    .replace(/\p{M}/gu, "") // accents and other combining marks
    .toLowerCase()
    .replace(/\s/gu, " ")
    .replace(/[^\p{L}\p{N} ]/gu, ""); // punctuation
}

/** Folded text plus, for each folded character, the index of the original character it came from. */
function foldWithMap(text: string): { folded: string; origin: number[] } {
  let folded = "";
  const origin: number[] = [];
  for (let i = 0; i < text.length; i++) {
    for (const c of fold(text[i])) {
      folded += c;
      origin.push(i);
    }
  }
  return { folded, origin };
}

/** Splits a query into folded search terms; empty for a blank query. */
export function searchTerms(query: string): string[] {
  return query
    .split(/\s+/)
    .map((word) => [...word].map(fold).join("").replace(/ /g, ""))
    .filter(Boolean);
}

/** True when every term appears in the title or the author. No terms matches everything. */
export function matchesBook(book: Searchable, terms: string[]): boolean {
  const title = foldWithMap(book.title).folded;
  const author = foldWithMap(book.author ?? "").folded;
  return terms.every((t) => title.includes(t) || author.includes(t));
}

export type Segment = { text: string; match: boolean };

/** Splits text into plain and matched segments for highlighting. */
export function highlight(text: string, terms: string[]): Segment[] {
  const { folded, origin } = foldWithMap(text);
  const marked = new Array<boolean>(text.length).fill(false);
  for (const term of terms) {
    for (let at = folded.indexOf(term); at !== -1; at = folded.indexOf(term, at + 1)) {
      // Mark every original character the matched folded characters came from.
      for (let k = origin[at]; k <= origin[at + term.length - 1]; k++) marked[k] = true;
    }
  }
  const segments: Segment[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = segments[segments.length - 1];
    if (last && last.match === marked[i]) last.text += text[i];
    else segments.push({ text: text[i], match: marked[i] });
  }
  return segments;
}
