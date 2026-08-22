import "server-only";
import { limits } from "@/config/site";
import type { AnalysisUsage } from "@/lib/analysis/types";
import { getDb } from "@/lib/db";
import { usageRecords } from "@/lib/db/schema";
import { and, eq, gt, sql } from "drizzle-orm";

type Plan = AnalysisUsage["plan"];
const WINDOW_MS = 24 * 60 * 60 * 1000;

export function planLimit(plan: Plan): number {
  return plan === "desk" ? limits.deskDailyAnalyses : plan === "pro" ? limits.proDailyAnalyses : limits.anonymousDailyAnalyses;
}

/* In-memory fallback when no database is configured (dev / preview). */
const mem = new Map<string, number[]>();

function memUsage(key: string): { used: number; oldest: number | null } {
  const now = Date.now();
  const arr = (mem.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  mem.set(key, arr);
  return { used: arr.length, oldest: arr[0] ?? null };
}

export async function getUsage(key: string, plan: Plan): Promise<AnalysisUsage> {
  const db = getDb();
  const limit = planLimit(plan);
  const since = new Date(Date.now() - WINDOW_MS);
  if (db) {
    try {
      const rows = await db
        .select({ count: sql<number>`count(*)`, oldest: sql<Date | null>`min(${usageRecords.createdAt})` })
        .from(usageRecords)
        .where(and(eq(usageRecords.subjectKey, key), gt(usageRecords.createdAt, since)));
      const used = Number(rows[0]?.count ?? 0);
      const oldest = rows[0]?.oldest ? new Date(rows[0].oldest).getTime() : null;
      return { used, limit, remaining: Math.max(0, limit - used), resetsAt: (oldest ?? Date.now()) + WINDOW_MS, plan };
    } catch (err) {
      console.warn("[usage] db read failed, using memory:", err instanceof Error ? err.message : err);
    }
  }
  const { used, oldest } = memUsage(key);
  return { used, limit, remaining: Math.max(0, limit - used), resetsAt: (oldest ?? Date.now()) + WINDOW_MS, plan };
}

/** Attempts to consume one analysis. Returns updated usage and whether it was allowed. */
const DEDUPE_MS = 10 * 60 * 1000;
const recent = new Map<string, number>();

/**
 * Attempts to consume one analysis. Re-opening the same symbol within ten
 * minutes (refresh, horizon switch) does not consume another read.
 */
export async function consumeUsage(key: string, plan: Plan, symbol: string): Promise<{ allowed: boolean; usage: AnalysisUsage }> {
  const db = getDb();
  const current = await getUsage(key, plan);
  const dk = `${key}:${symbol}`;
  const last = recent.get(dk);
  if (last && Date.now() - last < DEDUPE_MS) return { allowed: true, usage: current };
  if (db) {
    try {
      const dup = await db.select({ id: usageRecords.id }).from(usageRecords).where(and(eq(usageRecords.subjectKey, key), eq(usageRecords.symbol, symbol), gt(usageRecords.createdAt, new Date(Date.now() - DEDUPE_MS)))).limit(1);
      if (dup[0]) { recent.set(dk, Date.now()); return { allowed: true, usage: current }; }
    } catch { /* ignore */ }
  }
  if (current.remaining <= 0) return { allowed: false, usage: current };
  recent.set(dk, Date.now());
  if (db) {
    try {
      await db.insert(usageRecords).values({ subjectKey: key, kind: "analysis", symbol });
      return { allowed: true, usage: { ...current, used: current.used + 1, remaining: current.remaining - 1 } };
    } catch (err) {
      console.warn("[usage] db write failed, using memory:", err instanceof Error ? err.message : err);
    }
  }
  const arr = mem.get(key) ?? [];
  arr.push(Date.now());
  mem.set(key, arr);
  return { allowed: true, usage: { ...current, used: current.used + 1, remaining: current.remaining - 1 } };
}

/* Simple per-key request throttle for expensive endpoints (in-memory). */
const hits = new Map<string, number[]>();
export function throttle(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) { hits.set(key, arr); return false; }
  arr.push(now);
  hits.set(key, arr);
  return true;
}
