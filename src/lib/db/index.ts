import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type DB = ReturnType<typeof drizzle<typeof schema>>;

const onWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

function create(max: number): DB | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  try {
    const client = postgres(url, { prepare: false, max, idle_timeout: onWorkers ? 2 : 20, connect_timeout: 8 });
    return drizzle(client, { schema });
  } catch (err) {
    console.warn("[db] failed to initialize:", err instanceof Error ? err.message : err);
    return null;
  }
}

const g = globalThis as unknown as { __pegDb?: DB | null };

/**
 * Returns a Drizzle client, or `null` when DATABASE_URL is not configured.
 * On Cloudflare Workers sockets cannot be shared between requests, so a fresh
 * single-connection client is created per call (the Supabase pooler absorbs the churn).
 * On Node the client is cached for the process lifetime.
 */
export function getDb(): DB | null {
  if (onWorkers) return create(1);
  if (g.__pegDb === undefined) g.__pegDb = create(4);
  return g.__pegDb;
}

export const hasDatabase = !!process.env.DATABASE_URL;
