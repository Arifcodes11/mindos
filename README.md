# MindOS — Your AI-Powered Second Brain

**Live demo:** [getmindos.vercel.app](https://getmindos.vercel.app)  
**Built:** 2025  
Individual academic project — built solo (2025)  
**Demo account:** `demo@mindos.app` / `Demo@12345` — pre-loaded with a sample
knowledge base, no sign-up needed.

MindOS is an AI-powered knowledge repository: capture notes, ideas, links and
documents as **memories**, organise them with tags, pins and reminders, then
ask questions in natural language and get answers **retrieved from your own
knowledge, with citations**.

Built by [Mohammed Arif](https://github.com/Arifcodes11). Originally deployed
on Microsoft Azure; moved to Vercel + Neon free tiers because Azure's free
subscription is time-limited (popular services free for 12 months, then
pay-as-you-go) — this setup stays live long-term at no cost, with no credit
card: a single Next.js app on Vercel Hobby with Neon Postgres, a
self-contained TF-IDF embedding/retrieval pipeline (REST APIs, chunking,
embeddings, top-k vector retrieval, RAG generation), and optional Gemini
for fluent answers.

<p align="center"><img src="docs/screenshot.jpg" alt="MindOS — AI-powered second brain" width="720"></p>

## Features

- **Overview** — greeting, vault stats, quick capture, tag cloud, upcoming
  reminders, suggested questions.
- **Library** — memory CRUD with pin/favourite, tag filters and live search;
  notes, links and uploads in one place.
- **Ask MindOS** — chat with your knowledge. Answers cite the source
  memories with match scores and snippets.
- **Capture** — quick notes, link capture (URL + your notes), and
  `.txt`/`.md` file upload that is chunked and embedded instantly.
- **Reminders** — due list with "due soon" highlighting.
- **Insights** — memories by tag, capture rhythm by month, and a tag
  co-occurrence graph showing how your ideas connect.
- **Real auth** — email/password, bcrypt hashing, httpOnly JWT session
  cookies; demo account auto-seeded on first database bootstrap.
- **Light/dark themes** — deep aubergine ink or warm paper, your choice.

## The RAG pipeline

```mermaid
flowchart LR
    A[Memory saved] --> B[Chunk<br/>sentence-aware, ~600 chars, overlap]
    B --> C[Embed<br/>TF-IDF sparse vectors]
    C --> D[(Postgres<br/>memory_chunks)]
    E[User question] --> F[Embed query]
    F --> G[Retrieve top-k<br/>cosine similarity + title/tag boost]
    D --> G
    G --> H[Augment context<br/>best chunks per memory]
    H --> I{GEMINI_API_KEY set?}
    I -- yes --> J[Gemini answer<br/>with citations]
    I -- no / error --> K[Extractive answer<br/>from retrieved chunks]
    J --> L[Answer + citations]
    K --> L
```

Honest free-tier notes:

- Embeddings are TF-IDF vectors computed in-process and stored as JSONB in
  Postgres; retrieval is cosine similarity over the signed-in user's chunks
  with IDF computed from their corpus. This is genuine vector retrieval, but
  lexical rather than neural — it will not match synonyms the way a hosted
  embedding model would.
- The pipeline has clean provider seams: swap
  `embedTerms`/`retrieveChunks` in `src/lib/server/rag.ts` for Mistral
  embeddings + Pinecone and nothing else changes.
- Generation is extractive by default (works with **no AI key at all**);
  set `GEMINI_API_KEY` (free tier) for fluent answers, with automatic
  fallback to extractive on any error. When retrieval finds nothing, MindOS
  says so and suggests what to capture — it never invents memories.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15.5 (App Router) + React 19 + TypeScript |
| UI | Tailwind CSS 4, Fraunces + Outfit, Lucide icons, light/dark themes |
| Backend | Next.js API routes in the same app (same origin, no CORS) |
| Database | Neon Postgres (free) via `@neondatabase/serverless`, raw SQL |
| Auth | bcryptjs + `jose` JWT in an httpOnly, SameSite=Lax cookie |
| AI / RAG | Chunking + TF-IDF embeddings + cosine top-k retrieval; optional Gemini |
| Hosting | Vercel Hobby (free, no card) |

## Architecture

```
Browser ──► Next.js app (Vercel)
              ├─ /            landing (constellation hero, RAG explainer, demo)
              ├─ /login /signup
              ├─ /dashboard   Overview · Library · Ask · Capture · Reminders · Insights
              └─ API routes
                   ├─ /api/auth/*            signup · login · logout · me
                   ├─ /api/memories          CRUD (pin, source type/url)
                   ├─ /api/chat              RAG chat + citations
                   ├─ /api/ai/search         RAG search + citations
                   ├─ /api/upload            .txt/.md → chunked memory
                   ├─ /api/reminders         CRUD
                   ├─ /api/insights          tag/month/co-occurrence stats
                   ├─ /api/memories/visualize  alias of /api/insights
                   └─ /api/health
                        │
                        ▼
              Neon Postgres — users · memories · memory_chunks · reminders
```

Tables bootstrap with idempotent `CREATE TABLE IF NOT EXISTS` on first
request (no migrations to run); the demo user, 9 sample memories (chunked +
embedded) and 2 reminders seed exactly once. Without `DATABASE_URL` an
in-memory store is used for local development — data resets on restart, so
production must set `DATABASE_URL`.

## API reference

All endpoints except auth and health require the session cookie and only ever
return the signed-in user's data. Inputs are validated with zod.

| Method | Route | Body / notes | Response |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | `{ name, email, password }` | `201 { user }` + cookie |
| POST | `/api/auth/login` | `{ email, password }` | `{ user }` + cookie |
| POST | `/api/auth/logout` | — | `{ ok: true }` |
| GET | `/api/auth/me` | — | `{ user }` or `401` |
| GET | `/api/memories` | pinned first, newest first | `Memory[]` |
| POST | `/api/memories` | `{ title, content, tags[], pinned?, sourceType?, sourceUrl? }` | `201 Memory + chunks` |
| PUT | `/api/memories/[id]` | partial update (incl. `pinned`) | `Memory` |
| DELETE | `/api/memories/[id]` | — | `{ ok: true }` |
| POST | `/api/chat` | `{ message, history? }` | `{ reply, citations[], references[], source, retrievedChunks }` |
| POST | `/api/ai/search` | `{ query }` | `{ answer, citations[], references[], source, retrievedChunks }` |
| POST | `/api/upload` | multipart `file` (.txt/.md, ≤512 KB) | `201 { ok, memory, chunks }` |
| GET/POST | `/api/reminders` | `{ title, details, datetime }` | `Reminder[]` / `201 Reminder` |
| DELETE | `/api/reminders/[id]` | — | `{ ok: true }` |
| GET | `/api/insights` | — | `{ total, tags[], byMonth[], cooccurrence[], recent[], … }` |
| GET | `/api/health` | — | `{ ok, database, ai, time }` |

`source` is `"gemini"` when Gemini answered, otherwise `"retrieval"`.

## Local setup

```bash
npm install
cp .env.example .env.local   # optional locally — in-memory mode works without it
npm run dev                  # http://localhost:3000
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | In production | Neon Postgres **pooled** connection string |
| `AUTH_SECRET` | With `DATABASE_URL` | Signs session JWTs (`openssl rand -base64 32`) |
| `GEMINI_API_KEY` | Optional | Fluent Gemini answers (free tier) |
| `GEMINI_MODEL` | Optional | Overrides default `gemini-2.0-flash` |

## Deploy for free (Vercel + Neon, no card)

1. **Neon** — create a free project at [neon.tech](https://neon.tech); copy
   the **pooled** connection string.
2. **Vercel** — import this repo (Hobby plan), framework preset Next.js.
3. Set `DATABASE_URL`, `AUTH_SECRET` (and optionally `GEMINI_API_KEY`).
4. Deploy. First request creates tables and seeds the demo account, so
   `demo@mindos.app / Demo@12345` works immediately at
   https://getmindos.vercel.app.

## Security

- Passwords hashed with bcrypt (cost 12); sessions are HS256 JWTs
  (7-day expiry) in httpOnly cookies (`Secure` in production,
  `SameSite=Lax`). `AUTH_SECRET` (32+ chars) is required with a database —
  there is no fallback secret in production.
- Every query is scoped by the session user's id, chunks included, so
  memories, reminders and search results never cross accounts.
- Rate limits (in-memory, per instance): login 10/15 min per IP+email,
  signup 5/hour per IP, chat/AI search 30/min per user, uploads 20/hour
  per user. Login compares against a dummy hash for unknown emails so
  timing does not reveal whether an account exists.
- Zod validation with length caps on every input; uploads restricted to
  small (512 KB) plain-text files with binary content rejected; saved
  links must be http(s) and are never fetched server-side.
- Security headers on every response: Content-Security-Policy,
  `X-Frame-Options: DENY`, `nosniff`, strict referrer policy,
  restrictive Permissions-Policy, and HSTS in production.
- No secrets in code — see `.env.example`. Parameterized SQL throughout.

## Roadmap

- PDF text extraction for uploads
- Hosted neural embeddings + vector DB (Mistral/Pinecone-ready seams exist)
- Shared/public memory collections
- Email/push reminder delivery

## Development & project structure

Single full-stack Next.js app — frontend and backend live in this one repository, separated internally (see Architecture).

| Document | Contents |
| --- | --- |
| [docs/PRINCIPLES.md](docs/PRINCIPLES.md) | Development principles (SOLID, DRY, KISS, YAGNI, 12-Factor, secure by design) |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Frontend/backend separation and repository layout |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Local setup, scripts and verification checklist |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Hosting, environment and rollback |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |


---

Built by [Mohammed Arif](https://github.com/Arifcodes11).

© 2025 Mohammed Arif. All rights reserved.
