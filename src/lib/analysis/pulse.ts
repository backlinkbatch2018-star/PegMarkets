import "server-only";
import { TRACKED_UNIVERSE } from "@/config/universe";
import { computeQuant, type QuantResult } from "./service";
import { cached } from "@/lib/market-data/cache";

export interface LeaderRow {
  symbol: string;
  name: string;
  group: string;
  price: number;
  changePercent: number;
  score: number;
  band: QuantResult["score"]["band"];
  trend: string;
  momentum: string;
  rs: number | null;
  roc20: number | null;
}

/** Ranks the PEG tracked universe by PEG Score. Cached for 10 minutes. */
export async function getTrackedLeaders(): Promise<{ rows: LeaderRow[]; failed: string[] }> {
  return cached("pulse:leaders", 10 * 60 * 1000, async () => {
    const failed: string[] = [];
    const results = await Promise.all(
      TRACKED_UNIVERSE.map(async (u): Promise<LeaderRow | null> => {
        try {
          const q = await computeQuant(u.symbol, "swing");
          return {
            symbol: q.symbol, name: u.name, group: u.group, price: q.quote.price, changePercent: q.quote.changePercent,
            score: q.score.total, band: q.score.band, trend: q.classifications.trend, momentum: q.classifications.momentum,
            rs: q.indicators.rsVsSpy60, roc20: q.indicators.roc20,
          };
        } catch {
          failed.push(u.symbol);
          return null;
        }
      }),
    );
    const rows = results.filter((r): r is LeaderRow => r !== null).sort((a, b) => b.score - a.score);
    return { rows, failed };
  });
}
