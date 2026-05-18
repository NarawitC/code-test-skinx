-- Seeds the SkinX database (PostgreSQL) — DATA ONLY.
--
-- Tables must already exist; the schema is owned by the TypeORM entities
-- (migrations) using SnakeNamingStrategy. This file is an optional manual
-- path:
--   psql "$DATABASE_URL" -f seed.sql
--
-- Inserts every row in one transaction, in FK-safe order.

\set ON_ERROR_STOP on
BEGIN;

\ir tag.sql
\ir user.sql
\ir post.sql
\ir post_tags_tag.sql
\ir admin.sql

COMMIT;
