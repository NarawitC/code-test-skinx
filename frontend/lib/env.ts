const API_URL = process.env.API_URL ?? "http://localhost:3001";

/** Server-only runtime configuration. Do not import from Client Components. */
export const env = {
  /** Base URL of the backend API (Express service). */
  API_URL,
} as const;
