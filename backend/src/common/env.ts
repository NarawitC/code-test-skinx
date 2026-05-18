import "dotenv/config";
import { z } from "zod";

/** Validated, typed environment. Parsed once at process start; boot fails
 *  fast if required config (JWT_SECRET) is missing. `data-source.ts` keeps
 *  its own pre-existing process.env reads (out of scope to refactor). */
const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(3001),
  POSTGRES_HOST: z.string().default("localhost"),
  POSTGRES_PORT: z.coerce.number().int().positive().default(5432),
  POSTGRES_USER: z.string().default("skinx"),
  POSTGRES_PASSWORD: z.string().default("skinx"),
  POSTGRES_DB: z.string().default("skinx"),
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
  JWT_EXPIRES_IN: z.string().min(1).default("1d"),
  CORS_ORIGIN: z.string().default("*"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const detail = parsed.error.issues
    .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
    .join("; ");
  console.error(`Invalid environment configuration: ${detail}`);
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
