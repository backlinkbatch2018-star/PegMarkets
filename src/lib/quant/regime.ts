/**
 * Market regime classification from SPY, QQQ and IWM.
 * Inputs: relationship to 20/50/200-day averages, short- and medium-term
 * momentum, volatility and agreement between the indices.
 */
import type { Bar } from "@/lib/market-data/types";
import { roc, rollingVolatility, sma, pctFrom, round } from "./indicators";
import type { MarketRegime, RegimeIndexRead, RegimeLabel } from "./types";

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
const lin = (v: number, a: number, b: number) => clamp(((v - a) / (b - a)) * 100);

export function readIndex(symbol: string, bars: Bar[]): RegimeIndexRead {
  const closes = bars.map((b) => b.close);
  const price = closes.at(-1) ?? null;
  const s20 = sma(closes, 20), s50 = sma(closes, 50), s200 = sma(closes, 200);
  const r5 = roc(closes, 5), r20 = roc(closes, 20), r60 = roc(closes, 60);
  const vol = rollingVolatility(closes, 20);
  const prev = closes.at(-2) ?? null;
  const dailyChangePct = price !== null && prev !== null && prev !== 0 ? ((price - prev) / prev) * 100 : null;

  let score = 50;
  if (price !== null) {
    let s = 0, n = 0;
    for (const ma of [s20, s50, s200]) {
      if (ma === null) continue;
      n++;
      s += price > ma ? 1 : 0;
    }
    const structure = n ? (s / n) * 100 : 50; // 0-100
    const m20 = r20 === null ? 50 : lin(r20, -6, 6);
    const m5 = r5 === null ? 50 : lin(r5, -3, 3);
    const v = vol === null ? 50 : 100 - lin(vol, 10, 35);
    score = clamp(structure * 0.4 + m20 * 0.3 + m5 * 0.15 + v * 0.15);
  }

  return {
    symbol,
    price: round(price, 2),
    dailyChangePct: round(dailyChangePct, 2),
    aboveSma20: price !== null && s20 !== null ? price > s20 : null,
    aboveSma50: price !== null && s50 !== null ? price > s50 : null,
    aboveSma200: price !== null && s200 !== null ? price > s200 : null,
    roc5: round(r5, 2),
    roc20: round(r20, 2),
    roc60: round(r60, 2),
    volatility20: round(vol, 2),
    distSma50Pct: round(pctFrom(price, s50), 2),
    score: Math.round(score),
  };
}

export function classifyRegime(indices: RegimeIndexRead[], asOf: number): MarketRegime {
  if (!indices.length) {
    return { label: "MIXED", score: 50, reasons: ["Benchmark data unavailable."], indices: [], alignment: "Diverging", momentumState: "Flat", volatilityState: "Normal", asOf };
  }
  // Weight SPY most, then QQQ, then IWM.
  const weights: Record<string, number> = { SPY: 0.45, QQQ: 0.35, IWM: 0.2 };
  let ws = 0, wt = 0;
  for (const ix of indices) {
    const w = weights[ix.symbol] ?? 0.2;
    ws += ix.score * w;
    wt += w;
  }
  let score = wt ? ws / wt : 50;

  // Agreement: how many indices sit above their 50D.
  const above50 = indices.filter((x) => x.aboveSma50 === true).length;
  const below50 = indices.filter((x) => x.aboveSma50 === false).length;
  const alignment: MarketRegime["alignment"] =
    above50 === indices.length || below50 === indices.length ? "Aligned" : above50 >= indices.length - 1 || below50 >= indices.length - 1 ? "Mostly aligned" : "Diverging";
  if (alignment === "Diverging") score -= 6;

  const avgR20 = avg(indices.map((x) => x.roc20));
  const avgR5 = avg(indices.map((x) => x.roc5));
  const momentumState: MarketRegime["momentumState"] = avgR20 === null ? "Flat" : avgR20 > 1.5 ? "Rising" : avgR20 < -1.5 ? "Falling" : "Flat";
  const avgVol = avg(indices.map((x) => x.volatility20));
  const volatilityState: MarketRegime["volatilityState"] = avgVol === null ? "Normal" : avgVol < 12 ? "Calm" : avgVol > 22 ? "Elevated" : "Normal";
  if (volatilityState === "Elevated") score -= 5;

  score = Math.round(clamp(score));
  const label: RegimeLabel = score >= 72 ? "RISK ON" : score >= 55 ? "CONSTRUCTIVE" : score >= 40 ? "MIXED" : "DEFENSIVE";

  const reasons: string[] = [];
  const spy = indices.find((x) => x.symbol === "SPY");
  if (spy) {
    const mas = [spy.aboveSma20 && "20D", spy.aboveSma50 && "50D", spy.aboveSma200 && "200D"].filter(Boolean);
    reasons.push(mas.length === 3 ? "SPY is above its 20, 50 and 200-day averages." : mas.length === 0 ? "SPY is below its 20, 50 and 200-day averages." : `SPY is above its ${mas.join(" and ")} average${mas.length > 1 ? "s" : ""} but not all three.`);
  }
  reasons.push(`${above50} of ${indices.length} tracked indices are above their 50-day average (${alignment.toLowerCase()}).`);
  if (avgR20 !== null) reasons.push(`Average 20-day change across indices is ${avgR20 >= 0 ? "+" : ""}${avgR20.toFixed(1)}% (${momentumState.toLowerCase()} medium-term momentum).`);
  if (avgR5 !== null) reasons.push(`Average 5-day change is ${avgR5 >= 0 ? "+" : ""}${avgR5.toFixed(1)}%.`);
  if (avgVol !== null) reasons.push(`Realized 20-day volatility averages ${avgVol.toFixed(0)}% annualized (${volatilityState.toLowerCase()}).`);

  return { label, score, reasons, indices, alignment, momentumState, volatilityState, asOf };
}

function avg(vals: (number | null)[]): number | null {
  const v = vals.filter((x): x is number => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}
