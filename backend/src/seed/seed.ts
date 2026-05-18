import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppDataSource } from '../database/data-source.js';

/**
 * Seeds the database from the INSERT-only SQL in `format-data/sql/`.
 *
 * The schema is owned by migrations — this only loads data, and only into a
 * fresh schema. It is intentionally NOT idempotent (no TRUNCATE): re-seeding
 * a populated DB is a `pnpm db:reset` away. Guards turn the two failure modes
 * (no schema / already seeded) into actionable messages instead of raw PG
 * errors. All files run in one transaction, in FK-safe order.
 */

const SQL_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'format-data',
  'sql',
);

// FK-safe order: user & tag have no deps; post → user; post_tags_tag →
// post + tag; admin is independent.
const FILES = ['tag', 'user', 'post', 'post_tags_tag', 'admin'] as const;

async function seed(): Promise<void> {
  await AppDataSource.initialize();
  try {
    // Guard 1: schema must exist (migrations not yet run?).
    const [{ exists }] = await AppDataSource.query(
      `SELECT to_regclass('public.post') IS NOT NULL AS exists`,
    );
    if (!exists) {
      throw new Error(
        'Schema not found. Run `pnpm migration:run` before seeding.',
      );
    }

    // Guard 2: refuse to seed a populated DB (load-only by design).
    const [{ count }] = await AppDataSource.query(
      `SELECT count(*)::int AS count FROM "post"`,
    );
    if (count > 0) {
      throw new Error(
        `Database already has ${count} posts. Run \`pnpm db:reset\` then ` +
          `\`pnpm migration:run\` for a clean reseed.`,
      );
    }

    await AppDataSource.transaction(async (manager) => {
      for (const name of FILES) {
        const sql = readFileSync(join(SQL_DIR, `${name}.sql`), 'utf8');
        await manager.query(sql);
        console.log(`  loaded ${name}.sql`);
      }
    });

    const tables = ['user', 'tag', 'post', 'post_tags_tag', 'admin'];
    const counts = await Promise.all(
      tables.map(async (t) => {
        const [{ n }] = await AppDataSource.query(
          `SELECT count(*)::int AS n FROM "${t}"`,
        );
        return `${t}=${n}`;
      }),
    );
    console.log(`Seed complete: ${counts.join(' ')}`);
  } finally {
    await AppDataSource.destroy();
  }
}

seed().catch((err: unknown) => {
  console.error(
    `Seed failed: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exitCode = 1;
});
