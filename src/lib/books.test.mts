import assert from "node:assert/strict";
import { test } from "node:test";
import { bookInput, bookKey } from "./books";

test("bookKey ignores case and spacing", () => {
  assert.equal(bookKey("The Hobbit", "J.R.R. Tolkien"), bookKey("  the   HOBBIT ", "j.r.r.  tolkien"));
});

test("bookKey treats missing and empty author the same", () => {
  assert.equal(bookKey("Julia", null), bookKey("Julia", ""));
  assert.equal(bookKey("Julia", undefined), bookKey("Julia", "  "));
});

test("bookKey distinguishes same title by different authors", () => {
  assert.notEqual(bookKey("Collected Poems", "Sylvia Plath"), bookKey("Collected Poems", "W. B. Yeats"));
  assert.notEqual(bookKey("Collected Poems", "Sylvia Plath"), bookKey("Collected Poems", null));
});

test("bookInput trims, requires a title, and nulls an empty author", () => {
  assert.deepEqual(bookInput.parse({ title: "  Julia ", author: "  " }), { title: "Julia", author: null });
  assert.deepEqual(bookInput.parse({ title: "Julia" }), { title: "Julia", author: null });
  assert.equal(bookInput.safeParse({ title: "   ", author: "x" }).success, false);
});
