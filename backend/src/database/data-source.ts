import "reflect-metadata";
import "dotenv/config";
import { DataSource } from "typeorm";
import { SnakeNamingStrategy } from "typeorm-naming-strategies";
import { Admin, Post, Tag, User } from "@/entities/index.ts";

/**
 * TypeORM DataSource — single source of truth for the schema.
 *
 * `synchronize` is off: the schema is created/updated via explicit
 * migrations (`src/migrations`). Seed data (INSERT-only SQL in
 * `format-data/sql`) is loaded separately, after the schema exists.
 *
 * `SnakeNamingStrategy` is fully canonical — no explicit @Entity/@JoinTable
 * name overrides anywhere. Resolved schema: tables `user`, `tag`, `post`,
 * `admin`; FK `author_id`; join table `post_tags_tag` (`post_id`, `tag_id`).
 * The seed SQL in `format-data/sql` is generated to match these names.
 */
// tsx (dev / the `typeorm` CLI) runs this from `.ts`; `node dist/index.js`
// runs the bundled `.js` and has no compiled migration files. TypeORM
// imports the migrations glob on `initialize()`, so a `.ts` glob crashes
// plain Node. The running server never applies migrations (that is done
// via the `typeorm` CLI), so only load the glob when running from source.
const runningFromSource = import.meta.url.endsWith(".ts");

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.POSTGRES_HOST ?? "localhost",
  port: Number(process.env.POSTGRES_PORT ?? 5432),
  username: process.env.POSTGRES_USER ?? "skinx",
  password: process.env.POSTGRES_PASSWORD ?? "skinx",
  database: process.env.POSTGRES_DB ?? "skinx",
  entities: [User, Tag, Post, Admin],
  migrations: runningFromSource ? ["src/migrations/*.ts"] : [],
  namingStrategy: new SnakeNamingStrategy(),
  synchronize: false,
  logging: false,
});
