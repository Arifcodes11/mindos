# Deployment — MindOS

Hosted on **Vercel (Hobby, free, no card)** with **Neon Postgres
(free)**.

1. Create a free Neon project and copy the **pooled** connection string.
2. Import this repo into Vercel (Next.js preset).
3. Set `DATABASE_URL` and `AUTH_SECRET` (and optionally
   `GEMINI_API_KEY`).
4. Deploy. The first request creates the tables and seeds the demo
   account, so the demo login works immediately at
   https://getmindos.vercel.app.

Notes:

- Pushes to `main` deploy automatically; rollback is reverting the commit
  or promoting a previous Vercel deployment.
- Production must set `DATABASE_URL` — without it the app falls back to
  the in-memory store and data resets on restart.
- Originally deployed on Microsoft Azure; moved to Vercel + Neon free
  tiers because Azure's free subscription is time-limited.

## Environment variables (production)

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | In production | Neon Postgres **pooled** connection string |
| `AUTH_SECRET` | With `DATABASE_URL` | Signs session JWTs (`openssl rand -base64 32`) |
| `GEMINI_API_KEY` | Optional | Fluent Gemini answers (free tier) |
| `GEMINI_MODEL` | Optional | Overrides the default Gemini model |

## Release & rollback

- `main` is the deployable branch; merge only verified PRs.
- Record user-visible changes in [CHANGELOG.md](../CHANGELOG.md) under
  *Unreleased*.
- To roll back, revert the offending commit and redeploy (or promote the
  previous deployment in the hosting dashboard), then verify the live URL
  above returns 200.
