/**
 * Tests: library search (title, author and keyword matching, plus highlighting).
 *
 * What it covers
 *   The search box on the Library tab filters books as you type. A book matches when every
 *   word of the query appears somewhere in its title or author, ignoring case, accents and
 *   punctuation. Matched parts of the title/author are highlighted. These tests check the
 *   matching rules and the highlight segments. No database or browser needed.
 *
 * Code under test
 *   searchTerms(), matchesBook(), highlight()   from src/lib/search.ts
 *   (used in production by LibraryList in src/app/library-list.tsx)
 *
 * How to run
 *   npm test                                   # all tests in tests/
 *   node --conditions=react-server --import tsx --test tests/search.test.mts   # just this file
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { highlight, matchesBook, searchTerms } from "../src/lib/search";

const books = [
  { title: "Ring for Jeeves", author: "Wodehouse" },
  { title: "The Inimitable Jeeves", author: "Wodehouse" },
  { title: "Norse Mythology", author: "Neil Gaiman" },
  { title: "Captain Corelli's Mandolin", author: "Louis de Bernières" },
  { title: "Aunts Aren't Gentlemen", author: "Wodehouse" },
  { title: "Julia", author: null }, // older book saved without an author
];

/** Titles of the books matching a query. */
const search = (q: string) => books.filter((b) => matchesBook(b, searchTerms(q))).map((b) => b.title);

// Part of a title or author is enough.
test("matches part of a title or an author", () => {
  assert.deepEqual(search("jeev"), ["Ring for Jeeves", "The Inimitable Jeeves"]);
  assert.deepEqual(search("gaim"), ["Norse Mythology"]);
});

// Every word must match, in any order, and words may come from different fields.
test("requires every word, in any order, across title and author", () => {
  assert.deepEqual(search("jeeves ring"), ["Ring for Jeeves"]);
  assert.deepEqual(search("gaiman norse"), ["Norse Mythology"]);
  assert.deepEqual(search("jeeves gaiman"), []);
});

// What users type rarely matches the stored text exactly.
test("ignores case, accents and punctuation", () => {
  assert.deepEqual(search("JEEVES RING"), ["Ring for Jeeves"]);
  assert.deepEqual(search("bernieres"), ["Captain Corelli's Mandolin"]);
  assert.deepEqual(search("corellis"), ["Captain Corelli's Mandolin"]);
  assert.deepEqual(search("arent"), ["Aunts Aren't Gentlemen"]);
});

// A blank search shows the whole library; books without an author still match on title.
test("blank query matches everything; missing author is fine", () => {
  assert.equal(search("").length, books.length);
  assert.equal(search("   ").length, books.length);
  assert.deepEqual(search("julia"), ["Julia"]);
});

// Highlighting marks the original characters (accents and apostrophes included).
test("highlight returns matched and unmatched segments", () => {
  assert.deepEqual(highlight("Ring for Jeeves", searchTerms("jeeves ring")), [
    { text: "Ring", match: true },
    { text: " for ", match: false },
    { text: "Jeeves", match: true },
  ]);
  assert.deepEqual(highlight("Louis de Bernières", searchTerms("bernieres")), [
    { text: "Louis de ", match: false },
    { text: "Bernières", match: true },
  ]);
  assert.deepEqual(highlight("Aunts Aren't Gentlemen", searchTerms("arent")), [
    { text: "Aunts ", match: false },
    { text: "Aren't", match: true },
    { text: " Gentlemen", match: false },
  ]);
  assert.deepEqual(highlight("Julia", []), [{ text: "Julia", match: false }]);
});
