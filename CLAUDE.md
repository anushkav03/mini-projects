# Bookshelf Bot

Prototype web app: upload a photo of a bookshelf → a vision LLM extracts the books as structured JSON → saved to SQLite → search by title, author, or keyword.

## Branch rules (important)
- This project lives **only** on the standalone orphan branch `bookshelf-bot` inside the `mini-projects` repo.
- All work and commits for this project go on `bookshelf-bot`. Never merge it into `main` or any other branch, and never rebase it onto them.
- Check `git branch --show-current` before committing.

## Stack
- **Framework:** Next.js 16 (App Router, `src/` dir) + TypeScript (strict). Cache Components is on: see AGENTS.md and read `node_modules/next/dist/docs/` before using unfamiliar APIs.
- **Styling:** Tailwind CSS v4
- **Database:** Prisma **7.10** (pinned; Prisma 8's SQLite support is early-access only) + SQLite via `@prisma/adapter-better-sqlite3`. DB at `prisma/dev.db`, client generated to `src/generated/prisma` (neither committed). Config in `prisma.config.ts`; `DATABASE_URL` in `.env` (template: `.env.example`).
- **Vision:** Gemini API via `@google/genai`, using structured JSON output (`responseSchema`)
- **Secrets:** `GEMINI_API_KEY` in `.env.local` (gitignored). Never commit keys.

## Conventions
- Call Gemini only on the server (Route Handlers / Server Actions). Never expose the API key to the client.
- Validate LLM output with a Zod schema before writing to the DB.
- DB access goes through `src/lib/db.ts` (server-only). Pages that read the DB do it in an async component that calls `await connection()`, wrapped in `<Suspense>`. Server Actions call `refresh()` after mutating.
- Schema change: edit `prisma/schema.prisma`, then `npm run db:migrate -- --name <change>` (then `npx prisma generate`; Prisma 7 doesn't auto-generate).
- Check before committing: `npm run build && npm run lint`.
- Keep it a prototype: no auth, single user, small vertical slices that each run end to end.
