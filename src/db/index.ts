import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

let cachedPool: Pool | undefined;

function getPool(): Pool {
  if (cachedPool) return cachedPool;

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  const existing = globalForDb.__arenaNextJsPostgresqlPool;
  if (existing) {
    cachedPool = existing;
    return cachedPool;
  }

  cachedPool = new Pool({ connectionString: databaseUrl });
  if (process.env.NODE_ENV !== "production") {
    globalForDb.__arenaNextJsPostgresqlPool = cachedPool;
  }
  return cachedPool;
}

/**
 * Build the client on first use instead of at import time.
 * `next build` imports every route module to collect page data, and that runs
 * with no database configured — so creating the pool (and requiring env for
 * it) at module scope would fail the build. The "DATABASE_URL is required"
 * error now surfaces on the first query instead.
 */
function lazy<T extends object>(factory: () => T): T {
  let instance: T | undefined;
  return new Proxy({} as T, {
    get(_target, property) {
      instance ??= factory();
      const value = (instance as Record<PropertyKey, unknown>)[property];
      return typeof value === "function" ? value.bind(instance) : value;
    },
  });
}

export const pool = lazy(getPool);
export const db = lazy(() => drizzle(getPool()));
