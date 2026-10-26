/**
 * Tests: cleanup of Gemini's book-extraction reply.
 *
 * What it covers
 *   When a shelf photo is scanned, Gemini returns JSON like
 *   { books: [{ title, author, status, hint }] }, where status is "ok", "unsure" or "missing".
 *   Before the books reach the review table (where status becomes a green/yellow/red flag),
 *   parseExtraction() checks the shape and cleans each entry: it collapses whitespace, turns
 *   empty strings into null, removes duplicate titles, keeps unreadable books as "missing"
 *   rows, and repairs inconsistent statuses. These tests feed it hand-written replies.
 *   No API key or network needed.
 *
 * Code under test
 *   parseExtraction()   from src/lib/extraction.ts
 *   (called in production by extractBooks() in src/lib/gemini.ts)
 *
 * How to run
 *   npm test                                   # all tests in tests/
 *   node --conditions=react-server --import tsx --test tests/extraction.test.mts   # just this file
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseExtraction } from "../src/lib/extraction";

// Whitespace, empty strings and duplicate titles are cleaned up.
test("normalizes text and drops duplicate titles", () => {
  const books = parseExtraction({
    books: [
      { title: "  Norse   Mythology ", author: "Neil Gaiman", status: "ok", hint: "" },
      { title: "norse mythology", author: "neil gaiman", status: "ok", hint: "" }, // duplicate
      { title: "Julia", author: "", status: "unsure", hint: "" }, // unknown author
    ],
  });
  assert.deepEqual(books, [
    { title: "Norse Mythology", author: "Neil Gaiman", status: "ok", hint: null },
    { title: "Julia", author: null, status: "unsure", hint: null },
  ]);
});

// Unreadable books are kept (with their location hint) so the user can fill them in,
// and two unreadable books are never merged as "duplicates".
test("keeps missing books with their hint, never merging them", () => {
  const books = parseExtraction({
    books: [
      { title: "", author: "", status: "missing", hint: "red spine, 3rd from left" },
      { title: "", author: "", status: "missing", hint: "thin black spine, far right" },
    ],
  });
  assert.deepEqual(books, [
    { title: "", author: null, status: "missing", hint: "red spine, 3rd from left" },
    { title: "", author: null, status: "missing", hint: "thin black spine, far right" },
  ]);
});

// The model's status is corrected when it contradicts the title it returned.
test("repairs inconsistent statuses", () => {
  const books = parseExtraction({
    books: [
      { title: "   ", author: "", status: "ok", hint: "" }, // no title → missing
      { title: "The Earth Hums", author: "", status: "missing", hint: "" }, // partial read → unsure
      { title: "Young Skins", author: null, status: "probably", hint: null }, // unknown status → unsure
    ],
  });
  assert.deepEqual(
    books.map((b) => [b.title, b.status]),
    [
      ["", "missing"],
      ["The Earth Hums", "unsure"],
      ["Young Skins", "unsure"],
    ],
  );
  // Hints are only kept on missing books.
  assert.ok(books.slice(1).every((b) => b.hint === null));
});

// A photo with no books is a valid result, not an error.
test("accepts an empty shelf", () => {
  assert.deepEqual(parseExtraction({ books: [] }), []);
});

// A reply with the wrong shape must throw, so the UI shows "Couldn't read this photo".
test("rejects structurally wrong output", () => {
  assert.throws(() => parseExtraction({ titles: ["x"] }));
  assert.throws(() => parseExtraction(null));
});
