# SkinX Backend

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
- [Database Management](#database-management)
  - [Schema (migrations)](#schema-migrations)
  - [Seeding](#seeding)
  - [Regenerating seed data](#regenerating-seed-data)
- [API Documentation](#api-documentation)
  - [Authentication](#authentication)
  - [Endpoints](#endpoints)
  - [Example](#example)
- [Scripts](#scripts)
- [Security](#security)
- [Troubleshooting](#troubleshooting)

## Overview

The backend for the SkinX (Samawat Health) fullstack assignment: a Node.js API
that serves blog posts and tags behind JWT authentication. Data is seeded from
the repo-root `posts.json` into PostgreSQL via TypeORM. The full assignment
brief is in `../SkinX-Assignment-Software-Engineer-Fullstack.md`.

---

## Architecture

### Core Technologies

- **Framework**: Express 5
- **Language**: TypeScript
- **Runtime**: Node.js 24 (`tsx` for dev, `tsup` bundle for production)
- **Package manager**: pnpm 11
- **Database**: PostgreSQL 17 (via Docker Compose)
- **ORM**: TypeORM 0.3 — migrations own the schema (`synchronize` off)
- **Authentication**: Passport + JWT (`passport-jwt`), bcrypt password hashes
- **Validation**: Zod (request boundary)
- **Hardening**: `helmet`, `cors`, 1 MB JSON body limit

### Key Features

- JWT-protected access — login required before reading any data
- List posts with recency ordering and pagination
- Fetch a single post by id (with author and tags)
- Filter posts by tag (AND semantics — must match all requested tags)
- List all tags
- One-command seed from `posts.json`, normalized into relational tables
- Fail-fast, validated environment configuration

---

## Project Structure

```
backend/
├── src/
│   ├── index.ts            # app bootstrap (helmet, cors, routes, error envelope)
│   ├── common/             # env, validation, async handler, error handling
│   ├── database/           # TypeORM DataSource
│   ├── entities/           # Admin, Post, Tag, User
│   ├── migrations/         # schema DDL (source of truth)
│   ├── modules/            # feature modules: auth, posts, tags
│   │   └── <feature>/      #   routes → controller → service (+ Zod schema)
│   └── seed/               # SQL seed loader
├── format-data/sql/        # generated INSERT-only seed data
├── scripts/format-data.mjs # posts.json → format-data/sql/
└── docker-compose.yml      # PostgreSQL 17
```

Each module follows `routes → controller → service`, with Zod schemas
validating input at the route boundary.

---

## Installation

### Prerequisites

- Node.js >= 24 (nvm suggested)
- pnpm 11+ (`corepack enable` or `npm i -g pnpm`)
- Docker (for the PostgreSQL container)

### Setup

From `backend/`:

1. Install dependencies

```bash
pnpm install
```

2. Copy environment variables

```bash
cp .env.example .env
```

3. Edit `.env` — set a real `JWT_SECRET` (boot fails without it)

4. Start PostgreSQL

```bash
pnpm db:up
```

5. Create the schema

```bash
pnpm migration:run
```

6. Load the seed data

```bash
pnpm seed
```

---

## Environment Configuration

Config is parsed and validated once at startup (`src/common/env.ts`); the
process exits immediately if `JWT_SECRET` is missing or any value is invalid.

```bash
cp .env.example .env
```

### Environment Variables

| Variable            | Default       | Notes                                   |
| ------------------- | ------------- | --------------------------------------- |
| `PORT`              | `3001`        | HTTP port                               |
| `NODE_ENV`          | `development` | `development` \| `test` \| `production` |
| `POSTGRES_HOST`     | `localhost`   |                                         |
| `POSTGRES_PORT`     | `5432`        | also maps the Docker container port     |
| `POSTGRES_USER`     | `skinx`       |                                         |
| `POSTGRES_PASSWORD` | `skinx`       |                                         |
| `POSTGRES_DB`       | `skinx`       |                                         |
| `JWT_SECRET`        | _(required)_  | use a long random string                |
| `JWT_EXPIRES_IN`    | `1d`          | token lifetime                          |
| `CORS_ORIGIN`       | `*`           | comma-separated origins, or `*`         |

The `ADMIN_USERNAME` / `ADMIN_PASSWORD` lines in `.env.example` document the
**seeded** admin credentials (see [Authentication](#authentication)); they are
not read by the running app — the account is created by the seed SQL.

---

## Running the Application

```bash
# Development with hot reload
pnpm dev
```

Production-style run:

```bash
pnpm build && pnpm start
```

Verify it's up:

```bash
curl http://localhost:3001/health     # → {"status":"ok"}
```

---

## Database Management

Responsibilities are split: **migrations own the schema**, **SQL owns the
data**. The Docker container persists to `./data/postgres` (gitignored).

### Schema (migrations)

- Apply pending migrations

```bash
pnpm migration:run
```

- Generate a migration from entity changes

```bash
pnpm migration:generate src/migrations/YourMigrationName
```

- Revert the last migration

```bash
pnpm migration:revert
```

### Seeding

`pnpm seed` loads the INSERT-only SQL in `format-data/sql/` via the TypeORM
DataSource, in one FK-safe transaction (`tag → user → post → post_tags_tag →
admin`). It is **load-only by design** (not idempotent) and aborts with an
actionable message if the schema is missing or the DB is already seeded.

For a clean reseed:

```bash
pnpm db:reset             # drop the volume + restart Postgres (wipes data)
pnpm migration:run
pnpm seed
```

### Regenerating seed data

To rebuild the seed SQL from a changed `posts.json`:

```bash
node scripts/format-data.mjs    # rewrites format-data/sql/
```

See `format-data/README.md` for data-prep details.

---

## API Documentation

Base URL: `http://localhost:3001`

### Authentication

All `/posts`, `/tags`, and `/auth/me` routes require a Bearer token:
`Authorization: Bearer <token>`. Obtain one from `POST /auth/login`.

Authors in the data are not login accounts. System access uses the dedicated
seeded admin:

| Username | Password     |
| -------- | ------------ |
| `admin`  | `Admin@1234` |

### Endpoints

| Method | Path          | Auth | Body / Query                                  | Response                                          |
| ------ | ------------- | ---- | --------------------------------------------- | ------------------------------------------------- |
| GET    | `/health`     | —    | —                                             | `{ "status": "ok" }`                              |
| POST   | `/auth/login` | —    | `{ "username", "password" }`                  | `{ "token": "<jwt>" }`                            |
| GET    | `/auth/me`    | ✅   | —                                             | `{ "id", "username", "role" }`                    |
| GET    | `/posts`      | ✅   | `?tags=<uuid>&tags=<uuid>&page=1&pageSize=20` | `{ "data": Post[], "page", "pageSize", "total" }` |
| GET    | `/posts/:id`  | ✅   | `id` = post UUID                              | `Post` (with `author` + `tags`)                   |
| GET    | `/tags`       | ✅   | —                                             | `Tag[]`                                           |

`/posts` tag filtering is **AND** semantics: multiple `tags` returns only posts
that have _all_ of them. Pagination: `page` ≥ 1, `pageSize` 1–100 (default 20).

### Example

```bash
TOKEN=$(curl -s -X POST http://localhost:3001/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"Admin@1234"}' \
  | sed 's/.*"token":"\([^"]*\)".*/\1/')

curl http://localhost:3001/posts -H "Authorization: Bearer $TOKEN"
```

---

## Scripts

| Script                    | What it does                                |
| ------------------------- | ------------------------------------------- |
| `pnpm dev`                | run with hot reload (`tsx watch`)           |
| `pnpm build`              | bundle to `dist/` (`tsup`)                  |
| `pnpm start`              | run the built bundle (`node dist/index.js`) |
| `pnpm typecheck`          | `tsc --noEmit`                              |
| `pnpm format`             | Prettier write                              |
| `pnpm seed`               | load seed data (schema must exist first)    |
| `pnpm db:up`              | start the PostgreSQL container              |
| `pnpm db:down`            | stop the container                          |
| `pnpm db:reset`           | drop the volume and restart (wipes data)    |
| `pnpm migration:run`      | apply pending migrations                    |
| `pnpm migration:revert`   | revert the last migration                   |
| `pnpm migration:generate` | generate a migration from entity changes    |

---

## Security

- **Authentication**: JWT issued on login; every data route is guarded by a
  Passport JWT strategy. Tokens expire per `JWT_EXPIRES_IN`.
- **Password storage**: admin credentials stored as bcrypt hashes (cost 10) —
  never plaintext.
- **Input validation**: every request body, query, and param is validated with
  Zod at the route boundary; invalid input is rejected before it reaches a
  service.
- **HTTP hardening**: `helmet` security headers, configurable `cors` origins,
  and a 1 MB JSON body limit.
- **Fail-fast config**: the process refuses to start with missing/invalid
  environment configuration (e.g. absent `JWT_SECRET`).
- **Errors**: a central error envelope returns consistent JSON without leaking
  internals.

---

## Troubleshooting

- **`Schema not found` on `pnpm seed`** — run `pnpm migration:run` first.
- **`Database already has N posts`** — the seeder is load-only; run
  `pnpm db:reset && pnpm migration:run && pnpm seed`.
- **`Invalid environment configuration: JWT_SECRET ...`** — set `JWT_SECRET`
  in `.env`.
- **Can't connect to Postgres** — ensure `pnpm db:up` ran and the
  `POSTGRES_*` values in `.env` match `docker-compose.yml`.
- **`401 Unauthorized`** — include `Authorization: Bearer <token>` from
  `/auth/login`; tokens expire per `JWT_EXPIRES_IN`.

---
