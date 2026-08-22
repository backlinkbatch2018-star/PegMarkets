import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type DB = ReturnType<typeof drizzle<typeof schema>>;

function create(): DB | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  try {
    const client = postgres(url, { prepare: false, max: 4, idle_timeout: 20, connect_timeout: 8 });
    return drizzle(client, { schema });
  } catch (err) {
    console.warn("[db] failed to initialize:", err instanceof Error ? err.message : err);
    return null;
  }
}

const g = globalThis as unknown as { __pegDb?: DB | null };
/** `null` when DATABASE_URL is not configured. Callers must handle the null case. */
export const db: DB | null = g.__pegDb ?? (g.__pegDb = create());
export const hasDatabase = db !== null;
