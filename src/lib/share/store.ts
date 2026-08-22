import "server-only";
import { randomBytes } from "node:crypto";
import { getDb } from "@/lib/db";
import { sharedAnalyses } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import type { Analysis } from "@/lib/analysis/types";

/** Public, account-free subset of an analysis. */
export interface SharedSnapshot {
  id: string;
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  score: Analysis["score"];
  regime: { label: string; score: number } | null;
  classifications: Analysis["classifications"];
  signals: Analysis["signals"];
  summary: string;
  setup: string;
  supports: string[];
  risks: string[];
  readSource: Analysis["readSource"];
  indicators: Pick<Analysis["indicators"], "distSma20Pct" | "distSma50Pct" | "distSma200Pct" | "roc20" | "roc60" | "rsVsSpy60" | "atrPct" | "relativeVolume" | "distFrom52wHighPct" | "rsi14" | "volatility20" | "maxDrawdown60">;
  asOf: number;
  createdAt: number;
  delayed: boolean;
}

const mem = new Map<string, SharedSnapshot>();

export function toSharedSnapshot(a: Analysis, id: string): SharedSnapshot {
  const i = a.indicators;
  return {
    id,
    symbol: a.symbol,
    name: a.name,
    price: a.quote.price,
    changePercent: a.quote.changePercent,
    score: a.score,
    regime: a.regime ? { label: a.regime.label, score: a.regime.score } : null,
    classifications: a.classifications,
    signals: a.signals,
    summary: a.read.summary,
    setup: a.read.setup,
    supports: a.read.supports,
    risks: a.read.risks,
    readSource: a.readSource,
    indicators: { distSma20Pct: i.distSma20Pct, distSma50Pct: i.distSma50Pct, distSma200Pct: i.distSma200Pct, roc20: i.roc20, roc60: i.roc60, rsVsSpy60: i.rsVsSpy60, atrPct: i.atrPct, relativeVolume: i.relativeVolume, distFrom52wHighPct: i.distFrom52wHighPct, rsi14: i.rsi14, volatility20: i.volatility20, maxDrawdown60: i.maxDrawdown60 },
    asOf: a.quote.asOf,
    createdAt: Date.now(),
    delayed: a.provider.delayed,
  };
}

export async function createShare(a: Analysis): Promise<string> {
  const db = getDb();
  const id = randomBytes(9).toString("base64url"); // 72 bits, URL-safe
  const snap = toSharedSnapshot(a, id);
  if (db) {
    try {
      await db.insert(sharedAnalyses).values({ id, analysisId: a.id, symbol: a.symbol, snapshot: snap });
      return id;
    } catch (err) {
      console.warn("[share] db write failed, using memory:", err instanceof Error ? err.message : err);
    }
  }
  mem.set(id, snap);
  return id;
}

export async function getShare(id: string): Promise<SharedSnapshot | null> {
  const db = getDb();
  if (!/^[A-Za-z0-9_-]{8,24}$/.test(id)) return null;
  if (db) {
    try {
      const rows = await db.select().from(sharedAnalyses).where(eq(sharedAnalyses.id, id)).limit(1);
      if (rows[0]) {
        // Awaited on purpose: floating promises are treated as a hang by the Workers runtime.
        try { await db.update(sharedAnalyses).set({ views: sql`${sharedAnalyses.views} + 1` }).where(eq(sharedAnalyses.id, id)); } catch { /* view count is best-effort */ }
        return rows[0].snapshot as SharedSnapshot;
      }
    } catch (err) {
      console.warn("[share] db read failed:", err instanceof Error ? err.message : err);
    }
  }
  return mem.get(id) ?? null;
}
