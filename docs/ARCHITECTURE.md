# Architecture — MindOS

MindOS, an AI-powered second brain: capture memories, then ask questions and get answers retrieved from your own knowledge with citations.

- **Live:** https://getmindos.vercel.app
- **Stack:** Next.js 15.5 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Neon Postgres (`@neondatabase/serverless`, raw SQL) · bcryptjs + `jose` JWT · Zod · optional Gemini
- Single full-stack Next.js app — frontend and backend live in this one repository, separated internally (see Architecture).
- Individual academic project — built solo (2025).

## Frontend / backend separation

MindOS is a **single full-stack Next.js app** — one repository, one
deployment — with a strict internal frontend/backend separation:

| Layer | Location | Runs where |
| --- | --- | --- |
| Frontend (pages, UI) | `src/app/**/page.tsx`, `src/components/`, `src/lib/client.ts` | Browser (+ SSR) |
| Backend (API routes) | `src/app/api/**/route.ts` | Server only |
| Backend services | `src/lib/server/` (`store`, `auth`, `rag`, `ai`, `insights`) | Server only |
| Database | Neon Postgres (`users`, `memories`, `memory_chunks`, `reminders`) | Neon free tier |

Rules that keep the boundary clean:

- Browser code calls the API over HTTP via `src/lib/client.ts`; it never
  imports `src/lib/server/*`, so database credentials and auth secrets
  cannot reach the client bundle.
- API routes are thin: authenticate, validate with Zod, then delegate to
  `src/lib/server/` services. Business logic does not live in route files.
- Same-origin deployment means no CORS layer is needed; the session is an
  httpOnly JWT cookie.

Splitting this into separate frontend/backend repositories is intentionally
**not** done: at this scale one deployable keeps auth, types and releases
simple (KISS/YAGNI), while the internal boundary above preserves the
separation that matters.

## Repository layout

```
src/
  app/                  Frontend pages + backend API routes
    page.tsx            Landing page
    login/ signup/      Auth pages
    dashboard/          Overview · Library · Ask · Capture · Reminders · Insights
    api/                Backend route handlers (see Architecture)
      auth/ memories/ reminders/ chat/ ai/search/ upload/ insights/ health/
  components/           Shared UI (AuthForm, Logo, ThemeToggle)
  lib/
    client.ts           Browser-side API client helpers
    server/             Server-only code — never imported by the browser
      store.ts          Database access (Neon Postgres / in-memory dev store)
      auth.ts           Password hashing + JWT session cookies
      rag.ts            Chunking, TF-IDF embeddings, retrieval
      ai.ts             Optional Gemini answers with extractive fallback
      insights.ts       Tag / month / co-occurrence statistics
docs/                   Project documentation and screenshot
```

## Design notes

- Layering and the reasoning behind it are in
  [PRINCIPLES.md](PRINCIPLES.md); local setup is in
  [DEVELOPMENT.md](DEVELOPMENT.md); hosting is in
  [DEPLOYMENT.md](DEPLOYMENT.md).
- Keep new code in the layer it belongs to: UI in the presentation layer,
  request handling in routes/handlers, reusable logic in shared modules,
  and data access behind its existing boundary. If a change needs a new
  layer or moves files across layers, say so explicitly in the PR.
