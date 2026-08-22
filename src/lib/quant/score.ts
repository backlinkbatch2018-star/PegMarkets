/**
 * PEG Score — a 0–100 deterministic weighted classification that summarizes
 * alignment between observable trend, momentum, relative strength, volume,
 * volatility and broad-market conditions. It is NOT a forecast and must never
 * be described as a probability that a stock will rise.
 *
 * Weights:
 *   Trend Structure      30%
 *   Momentum             20%
 *   Relative Strength    20%
 *   Volume Confirmation  10%
 *   Volatility Quality   10%
 *   Market Regime        10%
 */
import type { Indicators, PegScore, ScoreBand, ScoreComponent, MarketRegime } from "./types";

export const SCORE_WEIGHTS = {
  trend: 0.3,
  momentum: 0.2,
  relativeStrength: 0.2,
  volume: 0.1,
  volatility: 0.1,
  regime: 0.1,
} as const;

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
/** Linear map of v from [a,b] → [0,100]. */
const lin = (v: number, a: number, b: number) => clamp(((v - a) / (b - a)) * 100);

export function trendSubScore(i: Indicators): { score: number; note: string } {
  const { price, sma20, sma50, sma200 } = i;
  if (price === null || sma20 === null) return { score: 50, note: "Insufficient history for trend structure." };
  let s = 0;
  let parts = 0;
  const pieces: string[] = [];
  // Position relative to each average (each worth up to 25).
  for (const [ma, name] of [[sma20, "20D"], [sma50, "50D"], [sma200, "200D"]] as const) {
    if (ma === null) continue;
    parts += 25;
    const d = ((price - ma) / ma) * 100;
    s += lin(d, -6, 6) * 0.25;
    pieces.push(`${d >= 0 ? "above" : "below"} ${name}`);
  }
  // Stacking order (worth 25).
  if (sma50 !== null) {
    parts += 25;
    let stack = 0;
    if (sma20 > sma50) stack += sma200 === null ? 25 : 12.5;
    if (sma200 !== null && sma50 > sma200) stack += 12.5;
    s += stack;
    if (stack === 25) pieces.push("averages stacked bullishly");
  }
  const score = parts ? clamp((s / parts) * 100) : 50;
  return { score, note: pieces.length ? `Price ${pieces.join(", ")}.` : "Limited trend inputs." };
}

export function momentumSubScore(i: Indicators): { score: number; note: string } {
  if (i.roc20 === null) return { score: 50, note: "Insufficient history for momentum." };
  const r20 = lin(i.roc20, -12, 12);
  const r60 = i.roc60 === null ? r20 : lin(i.roc60, -25, 25);
  const acc = i.momentumAcceleration === null ? 50 : lin(i.momentumAcceleration, -8, 8);
  const rsiAdj = i.rsi14 === null ? 0 : i.rsi14 > 80 ? -8 : i.rsi14 < 30 ? -5 : 0;
  const score = clamp(r20 * 0.45 + r60 * 0.35 + acc * 0.2 + rsiAdj);
  const note = `20D change ${i.roc20.toFixed(1)}%${i.roc60 !== null ? `, 60D ${i.roc60.toFixed(1)}%` : ""}${i.momentumAcceleration !== null ? `, ${i.momentumAcceleration >= 0 ? "accelerating" : "decelerating"}` : ""}.`;
  return { score, note };
}

export function relativeStrengthSubScore(i: Indicators): { score: number; note: string } {
  const rs60 = i.rsVsSpy60, rs20 = i.rsVsSpy20;
  if (rs60 === null && rs20 === null) return { score: 50, note: "Benchmark comparison unavailable." };
  const a = rs60 === null ? null : lin(rs60, -20, 20);
  const b = rs20 === null ? null : lin(rs20, -10, 10);
  const score = a !== null && b !== null ? clamp(a * 0.6 + b * 0.4) : (a ?? b ?? 50);
  const note = `${rs60 !== null ? `${rs60 >= 0 ? "+" : ""}${rs60.toFixed(1)} pts vs SPY over 60D` : ""}${rs20 !== null ? `${rs60 !== null ? ", " : ""}${rs20 >= 0 ? "+" : ""}${rs20.toFixed(1)} pts over 20D` : ""}.`;
  return { score, note };
}

export function volumeSubScore(i: Indicators): { score: number; note: string } {
  const rv = i.relativeVolume;
  if (rv === null) return { score: 50, note: "Volume history unavailable." };
  const up = (i.dailyChangePct ?? 0) >= 0;
  // Heavy volume on up days confirms; heavy volume on down days is distribution.
  let score: number;
  if (up) score = lin(rv, 0.5, 1.8);
  else score = 100 - lin(rv, 0.5, 1.8);
  score = clamp(score * 0.7 + 15); // keep within a moderate band; volume is confirmation, not direction
  return { score, note: `Relative volume ${rv.toFixed(2)}× on a ${up ? "up" : "down"} day.` };
}

export function volatilitySubScore(i: Indicators): { score: number; note: string } {
  const a = i.atrPct;
  if (a === null) return { score: 50, note: "ATR unavailable." };
  // Orderly volatility (1.5–3%) scores best; disorderly (>6%) scores worst.
  let score: number;
  if (a <= 1) score = 70;
  else if (a <= 3) score = 85;
  else if (a <= 4.5) score = 60;
  else if (a <= 6) score = 40;
  else score = 20;
  const ext = Math.abs(i.distSma20Pct ?? 0);
  if (ext > 10) score -= 15;
  const dd = i.maxDrawdown60 ?? 0;
  if (dd < -20) score -= 15;
  return { score: clamp(score), note: `ATR ${a.toFixed(2)}% of price; 60D drawdown ${dd.toFixed(1)}%.` };
}

export function regimeSubScore(regime: MarketRegime | null): { score: number; note: string } {
  if (!regime) return { score: 50, note: "Broad-market context unavailable." };
  return { score: clamp(regime.score), note: `Market regime ${regime.label.toLowerCase()}.` };
}

export function scoreBand(total: number): ScoreBand {
  if (total >= 85) return "EXCEPTIONAL";
  if (total >= 70) return "STRONG";
  if (total >= 55) return "CONSTRUCTIVE";
  if (total >= 40) return "MIXED";
  if (total >= 25) return "WEAKENING";
  return "DEFENSIVE";
}

export function computePegScore(i: Indicators, regime: MarketRegime | null): PegScore {
  const parts: [ScoreComponent["key"], string, { score: number; note: string }][] = [
    ["trend", "Trend Structure", trendSubScore(i)],
    ["momentum", "Momentum", momentumSubScore(i)],
    ["relativeStrength", "Relative Strength", relativeStrengthSubScore(i)],
    ["volume", "Volume Confirmation", volumeSubScore(i)],
    ["volatility", "Volatility Quality", volatilitySubScore(i)],
    ["regime", "Market Regime", regimeSubScore(regime)],
  ];
  const components: ScoreComponent[] = parts.map(([key, label, r]) => ({
    key,
    label,
    weight: SCORE_WEIGHTS[key],
    score: Math.round(r.score),
    contribution: Math.round(r.score * SCORE_WEIGHTS[key] * 10) / 10,
    note: r.note,
  }));
  const total = Math.round(clamp(components.reduce((a, c) => a + c.score * c.weight, 0)));
  return { total, band: scoreBand(total), components };
}

export const PEG_SCORE_TOOLTIP =
  "PEG Score summarizes alignment between observable trend, momentum, relative strength, volume, volatility and broad-market conditions. It is not a forecast.";
