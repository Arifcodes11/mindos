# Development — MindOS

## Local setup

Prerequisites: Node.js 20+.

```bash
npm install
cp .env.example .env.local   # optional locally — in-memory mode works without it
npm run dev                  # http://localhost:3000
```

Without `DATABASE_URL`, data lives in an in-memory store and resets on
restart. For persistent local data, use a free Neon project and set
`DATABASE_URL` + `AUTH_SECRET`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server on port 3000 |
| `npm run build` | Production build — run before every PR |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | In production | Neon Postgres **pooled** connection string |
| `AUTH_SECRET` | With `DATABASE_URL` | Signs session JWTs (`openssl rand -base64 32`) |
| `GEMINI_API_KEY` | Optional | Fluent Gemini answers (free tier) |
| `GEMINI_MODEL` | Optional | Overrides the default Gemini model |

Never commit real secrets. Local values belong in an untracked env file;
production values belong in the hosting provider's settings. If a secret
is ever pasted into chat, an issue or a commit, rotate it immediately.

## Workflow

1. Branch from `main` with a descriptive name (`feat/…`, `fix/…`,
   `docs/…`).
2. Make one focused change; keep formatting consistent with
   `.editorconfig`.
3. Verify (below), then open a PR using the template. Commits follow
   Conventional Commits — see [PRINCIPLES.md](PRINCIPLES.md).
4. Address review comments; squash-merge once approved and verified.

## Verification checklist

- `npm run lint` and `npm run build` pass.
- Log in with the demo account; capture a memory, ask a question and
  confirm the answer cites source memories; check reminders and insights.
- Confirm https://getmindos.vercel.app returns 200 after deploy.

There is currently no automated test suite in this repository, so the
manual checks above are the merge gate — run them and state the result
honestly in the PR.
