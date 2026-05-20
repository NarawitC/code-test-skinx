# SkinX Frontend

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
  - [Core Technologies](#core-technologies)
  - [Key Features](#key-features)
- [Project Structure](#project-structure)
- [Installation](#installation)
  - [Prerequisites](#prerequisites)
  - [Setup](#setup)
- [Environment Configuration](#environment-configuration)
  - [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Pages](#pages)
- [Scripts](#scripts)
- [Security](#security)
- [Troubleshooting](#troubleshooting)

## Overview

The Next.js web app for the SkinX (Samawat Health) fullstack assignment. Users
authenticate, browse the editorial posts list, filter by tag, and open posts
to read the sanitized HTML body. The full assignment brief is in
`../SkinX-Assignment-Software-Engineer-Fullstack.md`.

The backend (`../backend`) must be running first — this app talks to it
exclusively through internal Next.js route handlers that attach the Auth.js
session's bearer token to every outgoing call.

---

## Architecture

### Core Technologies

- **Framework**: Next.js 16 (App Router, Turbopack dev server)
- **Language**: TypeScript
- **Package manager**: pnpm
- **Styling**: Tailwind CSS v4
- **UI components**: shadcn/ui v4 on Base UI primitives
- **Auth**: NextAuth (Auth.js) v5 — credentials provider that calls the
  backend's `POST /auth/login`; the issued JWT is stored on the session
- **Server state**: TanStack Query (React Query) with paginated and infinite
  queries
- **Client state**: zustand (kept tiny — most filter state lives in URL params)
- **HTML sanitization**: `isomorphic-dompurify`
- **Theming**: `next-themes` (light/dark, hydration-safe toggle)
- **Icons**: `lucide-react`

### Key Features

- Login-gated routes — unauthenticated requests redirect to `/login`
- Posts list with two responsive variants
  - **Desktop**: 3-column grid + numbered pagination
  - **Mobile**: single-column list + infinite "Load more" pagination
- Tag filter (URL-driven via `?tag=<id>`) — the same query state survives
  reloads and back/forward
- Post detail page with safe HTML rendering (DOMPurify)
- Dark / light theme toggle, hydration-safe
- API token never reaches the browser — Auth.js holds the bearer server-side
  and the proxy routes forward it

---

## Project Structure

```
frontend/
├── app/
│   ├── _components/         # shared layout pieces (top bar, theme/logout, cards)
│   ├── api/                 # Next.js route handlers (server-side proxy to backend)
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── posts/route.ts            # GET /posts (list, paginated, filterable)
│   │   ├── posts/[id]/route.ts       # GET /posts/:id (detail)
│   │   └── tags/route.ts             # GET /tags
│   ├── login/               # public login screen
│   │   ├── _components/     #   form + animated background
│   │   └── page.tsx
│   ├── posts/[id]/          # post detail
│   │   ├── _components/     #   responsive detail view + skeleton
│   │   └── page.tsx
│   ├── layout.tsx           # root layout + providers
│   ├── page.tsx             # posts list (home)
│   └── globals.css          # Tailwind v4 entry + theme tokens
├── components/              # cross-feature components + shadcn primitives
│   ├── ui/                  # shadcn components
│   ├── brand-logo.tsx
│   ├── providers.tsx        # React Query + Theme + SessionProvider
│   └── theme-provider.tsx
├── hooks/                   # use-posts, use-tags, use-is-desktop, use-update-filter
├── lib/                     # api-client, env, format-date, initials, sanitize
├── types/                   # post, tag, next-auth augmentation
├── auth.ts                  # NextAuth config (credentials provider)
└── auth.config.ts           # callbacks + authorized() gate used by middleware
```

**Component placement rules** (per `CLAUDE.md`):

- Page-scoped components live in a `_components/` folder beside the page.
- Cross-feature components live in the root `components/` folder.
- File names are kebab-case; React components are UpperCamelCase with **named**
  exports.

---

## Installation

### Prerequisites

- Node.js (any version Next 16 supports — Node 20+ recommended)
- pnpm (`corepack enable` or `npm i -g pnpm`)
- A running backend on `http://localhost:3001` (see `../backend/README.md`)

### Setup

From `frontend/`:

1. Install dependencies

```bash
pnpm install
```

2. Copy the environment file

```bash
cp .env.example .env.local
```

3. Set `AUTH_SECRET` to a long random string — `npx auth secret` writes one for
   you, or generate one manually:

```bash
openssl rand -base64 32
```

4. Confirm `API_URL` points at your backend (defaults to
   `http://localhost:3001`).

---

## Environment Configuration

Variables are loaded from `.env.local` and validated lazily in
`lib/env.ts`. The app refuses to start a request that would call out without
a configured `API_URL`.

### Environment Variables

| Variable       | Default                 | Notes                                    |
| -------------- | ----------------------- | ---------------------------------------- |
| `AUTH_SECRET`  | _(required)_            | Auth.js session encryption key           |
| `API_URL`      | `http://localhost:3001` | base URL of the backend Express service  |
| `NEXTAUTH_URL` | inferred                | only needed when deploying behind a host |

Sign in with the backend's seeded admin:

| Username | Password     |
| -------- | ------------ |
| `admin`  | `Admin@1234` |

---

## Running the Application

```bash
# Development (Turbopack, hot reload)
pnpm dev
```

Open <http://localhost:3000>. You'll be redirected to `/login`.

Production-style run:

```bash
pnpm build && pnpm start
```

---

## Pages

| Route        | Purpose                                                          | Auth |
| ------------ | ---------------------------------------------------------------- | ---- |
| `/login`     | Credentials form; calls `POST /auth/login` on the backend        | —    |
| `/`          | Editorial posts list (responsive: grid on desktop, list mobile)  | ✅   |
| `/posts/:id` | Post detail with sanitized HTML rendering                        | ✅   |

The tag filter is URL-driven (`/?tag=<uuid>`), so deep-linking and the
browser back button just work.

---

## Scripts

| Script           | What it does                          |
| ---------------- | ------------------------------------- |
| `pnpm dev`       | Next dev server with Turbopack        |
| `pnpm build`     | production build                      |
| `pnpm start`     | run the production build              |
| `pnpm lint`      | ESLint                                |
| `pnpm typecheck` | `tsc --noEmit`                        |
| `pnpm format`    | Prettier write (TS / TSX)             |

---

## Security

- **Server-side auth**: NextAuth runs on the server; the backend JWT lives on
  the session and never reaches the browser. Client code calls relative
  `/api/...` routes, and the route handlers attach `Authorization: Bearer ...`
  before forwarding to the backend.
- **Route guard**: `auth.config.ts` redirects unauthenticated requests to
  `/login` via Next.js middleware. Server pages also call `auth()` and
  `redirect("/login")` defensively.
- **HTML rendering**: post bodies are HTML stored in the database. Before
  rendering with `dangerouslySetInnerHTML`, content is passed through
  `sanitizeHtml()` (DOMPurify) — list excerpts use `htmlToText()` which
  strips all tags and entities.
- **No secrets in the bundle**: `AUTH_SECRET` and `API_URL` are server-only.
  The `.env.example` only documents non-sensitive defaults.

---

## Troubleshooting

- **Redirect loop on `/login`** — the backend is not reachable. Confirm
  `pnpm dev` is running in `../backend` and that `API_URL` in `.env.local`
  matches.
- **`Configuration error` from Auth.js** — `AUTH_SECRET` is missing or
  changed mid-session. Set it in `.env.local` and clear cookies.
- **`401 Unauthorized` from `/api/posts`** — the session expired. Sign out
  (logout button in the top bar) and sign in again.
- **Hydration warning on the theme toggle** — should not occur; if it does,
  clear `next-themes` storage and reload.

---
