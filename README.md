# SkinX Assignment — Software Engineer (Fullstack)

A solution to the SkinX (Samawat Health) fullstack assignment. The full brief
is in [`SkinX-Assignment-Software-Engineer-Fullstack.md`](./SkinX-Assignment-Software-Engineer-Fullstack.md).

The repo is a two-workspace monorepo:

- [`backend/`](./backend) — Express + TypeORM + PostgreSQL API, JWT-protected,
  seeded from `posts.json`. See [`backend/README.md`](./backend/README.md).
- [`frontend/`](./frontend) — Next.js 16 app with NextAuth, TanStack Query,
  Tailwind v4, and shadcn/ui. See [`frontend/README.md`](./frontend/README.md).

---

## What it does

- Users sign in (credentials, JWT issued by the backend, held server-side by
  Auth.js).
- Authenticated users can browse a paginated list of editorial posts.
- A tag filter narrows the list; the selection is URL-driven so it survives
  reload and back/forward.
- Clicking a post opens a detail page that safely renders the HTML body.

This satisfies the assignment's functional requirements (login, list, detail,
HTML rendering, tag filter), with the data seeded from `posts.json` into
PostgreSQL through TypeORM, and the web app talking to the backend over HTTP.

---

## Quickstart

You'll need Node.js 20+, pnpm 11+, and Docker (for PostgreSQL).

```bash
# 1. Install dependencies
cd backend  && pnpm install
cd ../frontend && pnpm install
cd ..
```

```bash
# 2. Bring up the database, schema, and seed data
cd backend
cp .env.example .env          # set JWT_SECRET to a long random string
pnpm db:up                    # start PostgreSQL via docker compose
pnpm migration:run            # create schema
pnpm seed                     # load posts.json
pnpm dev                      # backend on http://localhost:3001
```

```bash
# 3. In a second terminal, start the web app
cd frontend
cp .env.example .env.local    # set AUTH_SECRET (or run: npx auth secret)
pnpm dev                      # frontend on http://localhost:3000
```

Open <http://localhost:3000> and sign in:

| Username | Password     |
| -------- | ------------ |
| `admin`  | `Admin@1234` |

For deeper setup, environment variables, scripts, API docs, and
troubleshooting, see the per-workspace READMEs:

- [`backend/README.md`](./backend/README.md)
- [`frontend/README.md`](./frontend/README.md)

---

## Repository layout

```
.
├── backend/         # Express API (TypeORM + PostgreSQL + Passport JWT)
├── frontend/        # Next.js 16 web app (NextAuth + TanStack Query)
├── posts.json       # source data — seeded into the database by the backend
├── SkinX-Assignment-Software-Engineer-Fullstack.md
└── README.md
```

---

## Evaluation criteria addressed

- **Code quality** — TypeScript end-to-end, ESLint + Prettier, Zod validation
  at the API boundary, DOMPurify on HTML rendering.
- **Project structure** — feature modules in the backend (`routes →
controller → service`); App Router with `_components/` folders for
  page-scoped UI and a shared `components/` folder for the rest.
- **Design pattern** — clear backend/frontend separation, server-side auth
  proxy so the JWT never reaches the browser, URL-driven filter state, and a
  responsive desktop/mobile split for the list view.
- **Security** — JWT auth on every data route, bcrypt password hashes,
  helmet/cors/body-size limits on the API, HTML sanitization in the web app,
  fail-fast environment validation on both sides.
- **Performance** — paginated and infinite queries with React Query caching,
  recency-ordered SQL with an INNER JOIN for tag filtering, `keepPreviousData`
  for snappy pagination, and Turbopack in dev.

---
