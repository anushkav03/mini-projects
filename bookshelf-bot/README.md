# Bookshelf Bot

Upload a photo of your bookshelf, let a vision model pull out the books, and search your library by title, author, or keyword.

## Run locally

```bash
cp .env.example .env
npm install            # also generates the Prisma client
npm run db:migrate     # creates prisma/dev.db
npm run dev            # http://localhost:3000
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (also type-checks) |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Apply/create Prisma migrations |
| `npm run db:studio` | Browse the database in Prisma Studio |
