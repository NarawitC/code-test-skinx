# format-data

INSERT-only PostgreSQL seed **data**, generated from the repo-root
`posts.json` by `backend/scripts/format-data.mjs`
(run: `node scripts/format-data.mjs`).

The flat post objects (`{ title, content, postedAt, postedBy, tags }`) are
normalized into relational rows. All primary keys are UUID v4.

> **Schema is owned by the TypeORM entities** (migrations). Table and column
> names are whatever `SnakeNamingStrategy` resolves with **no explicit
> `@Entity`/`@JoinTable` overrides** — these files are generated to match
> that exactly.

```
format-data/
└── sql/    INSERT-only .sql data (one file per table + orchestrator)
```

## sql/

Table names are double-quoted in the SQL so the reserved word `"user"` (and
any casing) is always safe.

| File                | Table           | Rows  | Columns                                    |
| ------------------- | --------------- | ----- | ------------------------------------------ |
| `user.sql`          | `"user"`        | 2886  | `id, name`                                 |
| `tag.sql`           | `"tag"`         | 30    | `id, name`                                 |
| `post.sql`          | `"post"`        | 9837  | `id, title, content, posted_at, author_id` |
| `post_tags_tag.sql` | `"post_tags_tag"` | 24573 | `post_id, tag_id`                        |
| `admin.sql`         | `"admin"`       | 1     | `id, username, password_hash, role`        |
| `seed.sql`          | —               | —     | Orchestrator: all rows in one FK-safe txn  |

`post_tags_tag` is the m2m join table name TypeORM derives from
`SnakeNamingStrategy` for `Post.tags` (`snakeCase('post_tags_tag')`).

### Seeding

The tables must already exist (created by the migration) before inserting.
Full sequence from scratch:

```bash
pnpm db:up            # start Postgres
pnpm migration:run    # create the schema
pnpm seed             # load the data (TypeORM seeder)
```

Two seeder implementations:

- **`pnpm seed`** (default, `src/seed/seed.ts`): reads each per-table `.sql`
  and runs it via the TypeORM DataSource in FK order (`tag → user → post →
  post_tags_tag → admin`), all in one transaction. Load-only by design —
  guards abort with an actionable message if the schema is missing or the DB
  is already seeded (re-seed via `pnpm db:reset` → `pnpm migration:run`).

## Relationships

- `post.author_id` → `"user".id`
- `post_tags_tag.post_id` → `"post".id`
- `post_tags_tag.tag_id` → `"tag".id`

## Admin login

Authors in `"user"` are data only and cannot log in. System access uses the
dedicated account in `"admin"`:

| Username | Password     |
| -------- | ------------ |
| `admin`  | `Admin@1234` |

Stored as a bcrypt hash (cost 10); the plaintext above is for local
development only.

## Regenerating

```bash
cd backend
node scripts/format-data.mjs
```

UUIDs are random per run, so regenerating produces a fresh, internally
consistent set of ids.
