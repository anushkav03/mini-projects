/**
 * Tests: book validation and duplicate matching.
 *
 * What it covers
 *   Every way of adding books (typing one in, or saving a reviewed scan on /add) goes
 *   through the same rules:
 *   - bookInput: trims title/author, requires both (neither may be blank), caps lengths.
 *   - bookKey: the identity used to skip duplicates; ignores case and spacing, and treats a
 *     missing author (older books saved before author was required) the same as an empty one.
 *   These are pure checks; no database is touched.
 *
 * Code under test
 *   bookInput, bookKey   from src/lib/books.ts
 *   (used in production by saveNewBooks() in the same file, which addBook() and saveBooks()
 *   in src/app/add/actions.ts call)
 *
 * How to run
 *   npm test                                   # all tests in tests/
 *   node --conditions=react-server --import tsx --test tests/books.test.mts   # just this file
 *
 *   --conditions=react-server is required: src/lib/books.ts imports "server-only" (via the
 *   database client), which throws outside server code unless this flag is set.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { bookInput, bookKey } from "../src/lib/books";

// "The Hobbit" typed differently must still count as the same book.
test("bookKey ignores case and spacing", () => {
  assert.equal(bookKey("The Hobbit", "J.R.R. Tolkien"), bookKey("  the   HOBBIT ", "j.r.r.  tolkien"));
});

// Unknown author can arrive as null (database), "" (form) or undefined.
test("bookKey treats missing and empty author the same", () => {
  assert.equal(bookKey("Julia", null), bookKey("Julia", ""));
  assert.equal(bookKey("Julia", undefined), bookKey("Julia", "  "));
});

// Same title by another author (or no author) is a different book and must not be skipped.
test("bookKey distinguishes same title by different authors", () => {
  assert.notEqual(bookKey("Collected Poems", "Sylvia Plath"), bookKey("Collected Poems", "W. B. Yeats"));
  assert.notEqual(bookKey("Collected Poems", "Sylvia Plath"), bookKey("Collected Poems", null));
});

// The validation shared by the add-book form and the scan review table.
test("bookInput trims both fields", () => {
  assert.deepEqual(bookInput.parse({ title: "  Julia ", author: " Sandra Newman  " }), {
    title: "Julia",
    author: "Sandra Newman",
  });
});

// Neither title nor author may be blank when saving to the database.
test("bookInput rejects a blank or missing title or author", () => {
  const error = (input: unknown) => bookInput.safeParse(input).error?.issues[0]?.message;
  assert.equal(error({ title: "   ", author: "Sandra Newman" }), "Title is required");
  assert.equal(error({ title: "Julia", author: "   " }), "Author is required");
  assert.equal(error({ title: "Julia", author: "" }), "Author is required");
  assert.equal(error({ title: "Julia" }), "Author is required"); // author missing entirely
  assert.equal(error({ title: "Julia", author: null }), "Author is required");
});
