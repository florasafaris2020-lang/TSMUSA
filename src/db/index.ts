import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * The pool is created lazily and only when DATABASE_URL is configured.
 * Production (Workers) may run without a Postgres connection; in that case
 * content getters fall back to the built-in seed copy instead of the whole
 * site failing at import time.
 */
const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

/** True inside a deployed Cloudflare Worker, including the local workerd preview. */
function isWorkersRuntime(): boolean {
  return typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
}
/**
 * The developer `.env` is compiled into the Workers bundle, but a Worker cannot
 * reach a database on the developer's loopback interface. Treat such a URL as
 * unset so the site renders its seeded content instead of hanging on connect.
 */
function configuredUrl(): string | undefined {
  const url = process.env.DATABASE_URL;
  if (!url) return undefined;
  if (isWorkersRuntime()) {
    try {
      const { hostname } = new URL(url);
      if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1" || hostname === "0.0.0.0") {
        return undefined;
      }
    } catch {
      return undefined;
    }
  }
  return url;
}

function createDb() {
  const databaseUrl = configuredUrl();
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  const pool =
    globalForDb.__arenaNextJsPostgresqlPool ??
    new Pool({
      connectionString: databaseUrl,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.__arenaNextJsPostgresqlPool = pool;
  }

  return drizzle(pool);
}

type Database = ReturnType<typeof createDb>;

let client: Database | null = null;

function instance(): Database {
  if (!client) client = createDb();
  return client;
}

/**
 * Evaluated on every call: a Worker only sees its secrets on `process.env`
 * once a request is being handled, not at module initialisation.
 */
export function hasDatabase(): boolean {
  return Boolean(configuredUrl());
}

export const db: Database = new Proxy({} as Database, {
  get(_target, prop) {
    const real = instance();
    const value = Reflect.get(real, prop);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
