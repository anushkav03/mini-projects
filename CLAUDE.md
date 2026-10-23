# Bookshelf Bot

Prototype web app: upload a photo of a bookshelf → a vision LLM extracts the books as structured JSON → saved to SQLite → search by title, author, or keyword.

## Branch rules (important)
- This project lives **only** on the standalone orphan branch `bookshelf-bot` inside the `mini-projects` repo.
- All work and commits for this project go on `bookshelf-bot`. Never merge it into `main` or any other branch, and never rebase it onto them.
- Check `git branch --show-current` before committing.

## Stack
- **Framework:** Next.js (App Router) + TypeScript (strict)
- **Styling:** Tailwind CSS
- **Database:** Prisma ORM + SQLite (`prisma/dev.db`, not committed)
- **Vision:** Gemini API via `@google/genai`, using structured JSON output (`responseSchema`)
- **Secrets:** `GEMINI_API_KEY` in `.env.local` (gitignored). Never commit keys.

## Conventions
- Call Gemini only on the server (Route Handlers / Server Actions). Never expose the API key to the client.
- Validate LLM output with a Zod schema before writing to the DB.
- Keep it a prototype: no auth, single user, small vertical slices that each run end to end.
