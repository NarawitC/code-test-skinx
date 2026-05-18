/**
 * format-data.mjs
 *
 * One-off ETL: normalizes the flat repo-root `posts.json` into INSERT-only
 * PostgreSQL data files under `backend/format-data/sql/`.
 *
 * Schema is owned by the TypeORM entities (migrations). Table/column names
 * are whatever SnakeNamingStrategy resolves with NO explicit overrides:
 *
 *   posts.json (flat)            ->  "post"           { id, title, content, posted_at, author_id }
 *   posts[].postedBy (string)    ->  "user"           { id, name }   ("user" is a reserved word)
 *   posts[].tags (string[])      ->  "tag"            { id, name }
 *                                ->  "post_tags_tag"  { post_id, tag_id }   (m2m join)
 *   (assignment login requirement)  "admin"           { id, username, password_hash, role }
 *
 * Keys are UUID v4 (crypto.randomUUID). Re-running regenerates ids.
 *
 * Usage:  node scripts/format-data.mjs
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import bcrypt from 'bcryptjs';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..', '..');
const baseDir = join(here, '..', 'format-data');
const sqlDir = join(baseDir, 'sql');

const SRC = join(repoRoot, 'posts.json');

// Documented admin credentials (see backend/format-data/README.md).
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'Admin@1234';
const BCRYPT_ROUNDS = 10;

// Rows per multi-row INSERT statement. Smaller for posts (large content).
const BATCH = 500;

mkdirSync(sqlDir, { recursive: true });

const writeSql = (name, body) => writeFileSync(join(sqlDir, name), body);

// --- Build normalized records ------------------------------------------------

console.log(`Reading ${SRC} ...`);
const rawPosts = JSON.parse(readFileSync(SRC, 'utf8'));
console.log(`Loaded ${rawPosts.length} posts.`);

/** name -> user record */
const usersByName = new Map();
const getUserId = (name) => {
  let u = usersByName.get(name);
  if (!u) {
    u = { id: randomUUID(), name };
    usersByName.set(name, u);
  }
  return u.id;
};

/** tag name -> tag record */
const tagsByName = new Map();
const getTagId = (name) => {
  let t = tagsByName.get(name);
  if (!t) {
    t = { id: randomUUID(), name };
    tagsByName.set(name, t);
  }
  return t.id;
};

const posts = [];
const postTags = [];

for (const p of rawPosts) {
  const postId = randomUUID();
  posts.push({
    id: postId,
    title: p.title,
    content: p.content,
    postedAt: p.postedAt,
    authorId: getUserId(p.postedBy),
  });
  for (const tag of p.tags ?? []) {
    postTags.push({ postId, tagId: getTagId(tag) });
  }
}

const users = [...usersByName.values()].sort((a, b) =>
  a.name.localeCompare(b.name),
);
const tags = [...tagsByName.values()].sort((a, b) =>
  a.name.localeCompare(b.name),
);
const admins = [
  {
    id: randomUUID(),
    username: ADMIN_USERNAME,
    passwordHash: bcrypt.hashSync(ADMIN_PASSWORD, BCRYPT_ROUNDS),
    role: 'admin',
  },
];

// --- SQL output (PostgreSQL, INSERT-only; schema owned by TypeORM) -----------

// Standard-conforming string literal: only single quotes need escaping
// (standard_conforming_strings is on by default in modern Postgres, so
// backslashes are literal). Newlines are valid inside quoted strings.
const lit = (v) =>
  v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`;

/**
 * Build a data-only table .sql: header comment + batched multi-row INSERTs.
 * `table` is the bare name; it is double-quoted in the SQL so reserved words
 * (e.g. "user") and any casing are always safe.
 */
const buildTable = (table, columns, rows, toValues) => {
  const out = [`-- ${table} (${rows.length} rows)`, ''];
  if (rows.length === 0) return out.join('\n') + '\n';
  const colList = columns.join(', ');
  for (let i = 0; i < rows.length; i += BATCH) {
    const slice = rows.slice(i, i + BATCH);
    out.push(`INSERT INTO "${table}" (${colList}) VALUES`);
    out.push(
      slice
        .map((r, j) => `  (${toValues(r)})${j === slice.length - 1 ? ';' : ','}`)
        .join('\n'),
    );
    out.push('');
  }
  return out.join('\n');
};

writeSql(
  'user.sql',
  buildTable('user', ['id', 'name'], users, (u) => `${lit(u.id)}, ${lit(u.name)}`),
);

writeSql(
  'tag.sql',
  buildTable('tag', ['id', 'name'], tags, (t) => `${lit(t.id)}, ${lit(t.name)}`),
);

writeSql(
  'post.sql',
  buildTable(
    'post',
    ['id', 'title', 'content', 'posted_at', 'author_id'],
    posts,
    (p) =>
      `${lit(p.id)}, ${lit(p.title)}, ${lit(p.content)}, ${lit(p.postedAt)}, ${lit(p.authorId)}`,
  ),
);

writeSql(
  'post_tags_tag.sql',
  buildTable(
    'post_tags_tag',
    ['post_id', 'tag_id'],
    postTags,
    (x) => `${lit(x.postId)}, ${lit(x.tagId)}`,
  ),
);

writeSql(
  'admin.sql',
  buildTable(
    'admin',
    ['id', 'username', 'password_hash', 'role'],
    admins,
    (a) =>
      `${lit(a.id)}, ${lit(a.username)}, ${lit(a.passwordHash)}, ${lit(a.role)}`,
  ),
);

writeSql(
  'seed.sql',
  `-- Seeds the SkinX database (PostgreSQL) — DATA ONLY.
--
-- Tables must already exist; the schema is owned by the TypeORM entities
-- (migrations) using SnakeNamingStrategy. This file is an optional manual
-- path:
--   psql "$DATABASE_URL" -f seed.sql
--
-- Inserts every row in one transaction, in FK-safe order.

\\set ON_ERROR_STOP on
BEGIN;

\\ir tag.sql
\\ir user.sql
\\ir post.sql
\\ir post_tags_tag.sql
\\ir admin.sql

COMMIT;
`,
);

console.log('Wrote backend/format-data/sql/ (INSERT-only, canonical snake names)');
console.log(`  user.sql           ${users.length}`);
console.log(`  tag.sql            ${tags.length}`);
console.log(`  post.sql           ${posts.length}`);
console.log(`  post_tags_tag.sql  ${postTags.length}`);
console.log(`  admin.sql          ${admins.length}  (${ADMIN_USERNAME} / ${ADMIN_PASSWORD})`);
console.log(`  seed.sql           orchestrator (FK-safe transaction, manual psql path)`);
