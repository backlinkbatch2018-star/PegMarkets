import "server-only";
import { getDb } from "@/lib/db";
import { analyses, users, watchlists, watchlistItems, alerts } from "@/lib/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { Analysis, AnalysisSnapshot } from "@/lib/analysis/types";
import { currentUser } from "@clerk/nextjs/server";

export async function ensureUser(userId: string): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    const u = await currentUser();
    await db.insert(users).values({ id: userId, email: u?.primaryEmailAddress?.emailAddress ?? null }).onConflictDoNothing();
  } catch (err) {
    console.warn("[account] ensureUser failed:", err instanceof Error ? err.message : err);
  }
}

export async function saveAnalysis(userId: string, a: Analysis): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    await ensureUser(userId);
    const snapshot: AnalysisSnapshot = { ...a, bars: undefined } as unknown as AnalysisSnapshot;
    delete (snapshot as Partial<Analysis>).bars;
    await db.insert(analyses).values({ id: a.id, userId, symbol: a.symbol, name: a.name, horizon: a.horizon, pegScore: a.score.total, band: a.score.band, regime: a.regime?.label ?? null, price: String(a.quote.price), snapshot }).onConflictDoNothing();
  } catch (err) {
    console.warn("[account] saveAnalysis failed:", err instanceof Error ? err.message : err);
  }
}

export async function listHistory(userId: string, limit = 50) {
  const db = getDb();
  if (!db) return null;
  try {
    return await db.select({ id: analyses.id, symbol: analyses.symbol, name: analyses.name, horizon: analyses.horizon, pegScore: analyses.pegScore, band: analyses.band, regime: analyses.regime, price: analyses.price, createdAt: analyses.createdAt }).from(analyses).where(eq(analyses.userId, userId)).orderBy(desc(analyses.createdAt)).limit(limit);
  } catch { return null; }
}

export async function getHistoryItem(userId: string, id: string): Promise<AnalysisSnapshot | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const rows = await db.select({ snapshot: analyses.snapshot }).from(analyses).where(and(eq(analyses.userId, userId), eq(analyses.id, id))).limit(1);
    return (rows[0]?.snapshot as AnalysisSnapshot) ?? null;
  } catch { return null; }
}

async function defaultWatchlist(userId: string) {
  const db = getDb();
  if (!db) return null;
  await ensureUser(userId);
  const rows = await db.select().from(watchlists).where(eq(watchlists.userId, userId)).limit(1);
  if (rows[0]) return rows[0];
  const id = nanoid(12);
  await db.insert(watchlists).values({ id, userId, name: "Watchlist" });
  return { id, userId, name: "Watchlist", createdAt: new Date() };
}

export async function isInWatchlist(userId: string, symbol: string): Promise<boolean | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const wl = await defaultWatchlist(userId);
    if (!wl) return null;
    const rows = await db.select({ id: watchlistItems.id }).from(watchlistItems).where(and(eq(watchlistItems.watchlistId, wl.id), eq(watchlistItems.symbol, symbol))).limit(1);
    return !!rows[0];
  } catch { return null; }
}

export async function listWatchlist(userId: string): Promise<string[] | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const wl = await defaultWatchlist(userId);
    if (!wl) return null;
    const rows = await db.select({ symbol: watchlistItems.symbol }).from(watchlistItems).where(eq(watchlistItems.watchlistId, wl.id)).orderBy(watchlistItems.addedAt);
    return rows.map((r) => r.symbol);
  } catch { return null; }
}

export async function addToWatchlist(userId: string, symbol: string, max: number): Promise<{ ok: boolean; reason?: string }> {
  const db = getDb();
  if (!db) return { ok: false, reason: "Database not configured" };
  const wl = await defaultWatchlist(userId);
  if (!wl) return { ok: false, reason: "Database not configured" };
  const existing = await db.select({ id: watchlistItems.id }).from(watchlistItems).where(eq(watchlistItems.watchlistId, wl.id));
  if (existing.length >= max) return { ok: false, reason: `Watchlist limit of ${max} symbols reached` };
  await db.insert(watchlistItems).values({ id: nanoid(12), watchlistId: wl.id, symbol }).onConflictDoNothing();
  return { ok: true };
}

export async function removeFromWatchlist(userId: string, symbol: string): Promise<void> {
  const db = getDb();
  if (!db) return;
  const wl = await defaultWatchlist(userId);
  if (!wl) return;
  await db.delete(watchlistItems).where(and(eq(watchlistItems.watchlistId, wl.id), eq(watchlistItems.symbol, symbol)));
}

export async function listAlerts(userId: string) {
  const db = getDb();
  if (!db) return null;
  try {
    return await db.select().from(alerts).where(eq(alerts.userId, userId)).orderBy(desc(alerts.createdAt));
  } catch { return null; }
}

export async function createAlert(userId: string, symbol: string, type: typeof alerts.$inferInsert.type) {
  const db = getDb();
  if (!db) return null;
  await ensureUser(userId);
  const id = nanoid(12);
  await db.insert(alerts).values({ id, userId, symbol, type });
  return id;
}

export async function deleteAlert(userId: string, id: string) {
  const db = getDb();
  if (!db) return;
  await db.delete(alerts).where(and(eq(alerts.userId, userId), eq(alerts.id, id)));
}
