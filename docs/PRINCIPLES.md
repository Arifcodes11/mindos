# Development Principles — MindOS

How MindOS, an AI-powered second brain: capture memories, then ask questions and get answers retrieved from your own knowledge with citations is built and maintained. Individual academic project — built solo (2025).
Maintainer: [Mohammed Arif](https://github.com/Arifcodes11).

## Principles

- **SOLID.** Small units with one responsibility, depending on stable
  interfaces/seams rather than concrete details, so a part can change
  without rewriting its neighbours.
- **DRY.** Shared rules (validation, auth checks, formatting, UI
  primitives) live in one place and are reused, never copy-pasted.
- **KISS.** Prefer the simplest design that solves the real problem;
  complexity must earn its place.
- **YAGNI.** Build for today's verified need, not speculative futures.
  Leave a clean seam where growth is likely instead of building it now.
- **Separation of concerns / layered design.** Presentation, transport
  (routes/API), domain logic and data access stay in distinct layers with
  one-way dependencies. See [ARCHITECTURE.md](ARCHITECTURE.md).
- **12-Factor.** Configuration comes from the environment, backing
  services are attached resources, logs go to stdout, and the same build
  runs locally and in production. See [DEPLOYMENT.md](DEPLOYMENT.md).
- **Secure by design.** Least privilege, validate all input, never commit
  secrets, and enforce authorization on the server side of any trust
  boundary — client-side checks are UX, not security.
- **Testing & verification.** Changes are verified before merge (lint,
  production build, and exercising the affected flow end to end). There
  is currently no automated test suite in this repository; adding one for
  the highest-risk logic is welcome, and new logic should be written so
  it can be tested in isolation. Never claim a check passed that was not
  run.
- **Conventional Commits.** Commit messages follow
  `type(scope): summary` (`feat`, `fix`, `docs`, `refactor`, `chore`, …)
  so history stays readable and releases can be derived from it.
- **Pull-request reviews.** Every change lands through a PR that states
  what changed and how it was verified, stays small and focused, and is
  reviewed against these principles before merge. No direct pushes of
  unreviewed feature work to `main`.

## How this shows up in this codebase

- **Separation of concerns.** Pages render, API routes authenticate/validate/delegate, and `src/lib/server/` holds the actual logic — `store.ts` (data), `auth.ts` (sessions), `rag.ts` (retrieval), `ai.ts` (generation), `insights.ts` (stats).
- **Dependency inversion (SOLID).** The RAG pipeline has provider seams: swapping `embedTerms`/`retrieveChunks` in `src/lib/server/rag.ts` for a hosted embedding model + vector DB changes nothing else. Generation likewise falls back from Gemini to extractive answers behind one interface.
- **DRY.** One session check and one user-scoping rule guard every API route; chunking/embedding runs through a single pipeline whether a memory arrives from quick capture, link capture or file upload.
- **KISS / YAGNI.** TF-IDF embeddings computed in-process and stored as JSONB in Postgres give genuine vector retrieval with no extra service; tables bootstrap idempotently on first request instead of a migration framework.
- **Secure by design.** Bcrypt password hashing, signed JWTs in httpOnly cookies (`Secure` in production, `SameSite=Lax`), every query scoped by the session user's id, Zod validation on inputs, and uploads restricted to small plain-text files with binary content rejected.
- **Honest degradation.** With no `GEMINI_API_KEY`, answers are extractive from retrieved chunks; when retrieval finds nothing, MindOS says so instead of inventing memories. Without `DATABASE_URL` an in-memory store is used for local development only — production must set it.
- **12-Factor config.** Database URL, auth secret and the optional Gemini key come from the environment; the same build runs locally and on Vercel.

## Related docs

- [Architecture](ARCHITECTURE.md) · [Development](DEVELOPMENT.md) ·
  [Deployment](DEPLOYMENT.md) · [Contributing](../CONTRIBUTING.md)
