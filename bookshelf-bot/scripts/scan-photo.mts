// Run Gemini extraction on local photos, bypassing the UI. Useful for prompt tuning.
// Usage: npm run scan -- test-photos/shelf.jpg [more.jpg ...]
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { extractBooks, DEFAULT_MODEL } from "../src/lib/gemini";

const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".heic": "image/heic" };

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("Usage: npm run scan -- <photo> [photo ...]");
  process.exit(1);
}
console.log(`model: ${process.env.GEMINI_MODEL || DEFAULT_MODEL}`);
for (const file of files) {
  const mime = MIME[extname(file).toLowerCase()];
  if (!mime) { console.error(`${file}: unsupported type`); continue; }
  const started = performance.now();
  try {
    const books = await extractBooks(await readFile(file), mime);
    console.log(`\n${file}: ${books.length} books in ${((performance.now() - started) / 1000).toFixed(1)}s`);
    console.table(books);
  } catch (err) {
    console.error(`\n${file}: ${(err as Error).message}`);
  }
}
