import assert from "node:assert/strict";
import { test } from "node:test";
import { parseExtraction } from "./extraction";

test("normalizes, dedupes and clamps Gemini output", () => {
  const books = parseExtraction({
    books: [
      { title: "  Norse   Mythology ", author: "Neil Gaiman", confidence: 0.95 },
      { title: "norse mythology", author: "neil gaiman", confidence: 0.9 }, // duplicate
      { title: "Julia", author: "", confidence: 1.7 }, // unknown author, out-of-range score
      { title: "   ", author: "Nobody", confidence: 0.5 }, // empty title dropped
      { title: "Young Skins", author: null, confidence: "0.4" }, // loose types
    ],
  });
  assert.deepEqual(books, [
    { title: "Norse Mythology", author: "Neil Gaiman", confidence: 0.95 },
    { title: "Julia", author: null, confidence: 1 },
    { title: "Young Skins", author: null, confidence: 0.4 },
  ]);
});

test("accepts an empty shelf", () => {
  assert.deepEqual(parseExtraction({ books: [] }), []);
});

test("rejects structurally wrong output", () => {
  assert.throws(() => parseExtraction({ titles: ["x"] }));
  assert.throws(() => parseExtraction(null));
});
