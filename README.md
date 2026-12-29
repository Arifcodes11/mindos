# MindOS — your mind, beautifully remembered

> A second brain that actually answers back. Capture what you learn,
> then ask in plain language — every answer is retrieved from your own
> memories and cites its sources.

**Live:** [getmindos.vercel.app](https://getmindos.vercel.app) ·
**Demo:** `demo@mindos.app` / `Demo@12345` — pre-loaded knowledge base, no sign-up needed

![MindOS dashboard](docs/screenshot.jpg)

## Inside the vault

- **Capture** — quick notes, links with your notes, and `.txt`/`.md`
  uploads (≤512 KB) that are chunked and embedded instantly.
- **Library** — memories with tags, pins, favourites, filters and live search.
- **Ask MindOS** — chat with your knowledge; answers cite the source
  memories with match scores and snippets. If retrieval finds nothing,
  it says so instead of inventing memories.
- **Reminders & insights** — due-soon highlighting, tag cloud,
  co-occurrence graph and your capture rhythm by month.
- **Themes** — deep aubergine ink or warm paper.

## The RAG pipeline (self-contained, honest limits)

```text
memory → sentence-aware chunks (~600 chars, overlap)
       → TF-IDF sparse vectors (JSONB in Postgres)
question → embed → cosine top-k (+ title/tag boost)
       → Gemini answer with citations, or extractive fallback
```

Embeddings are lexical TF-IDF computed in-process — genuine vector
retrieval, but it won't match synonyms like a neural model would.
Generation works with **no AI key at all** (extractive); set
`GEMINI_API_KEY` for fluent answers, with automatic fallback on error.
Provider seams in `src/lib/server/rag.ts` make hosted embeddings a swap,
not a rewrite.

## Stack

Next.js 15.5 (App Router) · React 19 · TypeScript · Tailwind CSS 4 ·
Neon Postgres via `@neondatabase/serverless` (raw SQL, parameterized) ·
bcrypt + `jose` JWT in an httpOnly cookie · Zod validation ·
Vercel Hobby hosting. One full-stack app — API routes live beside the UI.

## Run it locally

```bash
git clone https://github.com/Arifcodes11/mindos.git
cd mindos
npm install
cp .env.example .env.local   # optional locally — in-memory mode works without it
npm run dev                  # http://localhost:3000
```

Without `DATABASE_URL` data is in-memory and resets on restart; production
must set it. Tables bootstrap idempotently on first request and the demo
account seeds once — no migrations to run.

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | In production | Neon Postgres **pooled** connection string |
| `AUTH_SECRET` | With `DATABASE_URL` | Signs session JWTs (`openssl rand -base64 32`) |
| `GEMINI_API_KEY` | Optional | Fluent Gemini answers (free tier) |
| `GEMINI_MODEL` | Optional | Overrides the default Gemini model |

## Status & docs

Live on Vercel + Neon free tiers (originally Azure; moved so it stays up
at no cost). Roadmap: PDF extraction, hosted neural embeddings, shared
collections, reminder delivery. Docs:
[Architecture](docs/ARCHITECTURE.md) · [Development](docs/DEVELOPMENT.md) ·
[Deployment](docs/DEPLOYMENT.md) · [Principles](docs/PRINCIPLES.md) ·
[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

Built solo by [Mohd Arif](https://github.com/Arifcodes11), Software Engineer.
MIT licensed — see [LICENSE](./LICENSE).
