import { describe, it, expect } from "vitest";
import { computePegScore, scoreBand, SCORE_WEIGHTS } from "../score";
import { classifyRegime, readIndex } from "../regime";
import { computeIndicators } from "../compute";
import { classifyAll } from "../classify";
import type { Indicators } from "../types";
import type { Bar } from "@/lib/market-data/types";

const seq = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i));
const bars = (closes: number[]): Bar[] => closes.map((c, i) => ({ time: Date.UTC(2024, 0, 1) + i * 86400000, open: c, high: c * 1.01, low: c * 0.99, close: c, volume: 1_000_000 }));

const base: Indicators = {
  price: 100, dailyChangePct: 0.5, sma20: 95, sma50: 90, sma200: 80, distSma20Pct: 5.3, distSma50Pct: 11.1, distSma200Pct: 25,
  roc5: 2, roc20: 6, roc60: 18, rsi14: 62, atr14: 2, atrPct: 2, avgVolume20: 1e6, relativeVolume: 1.4, volatility20: 25,
  high20: 101, low20: 90, high52w: 102, low52w: 60, distFrom52wHighPct: -2, distFrom52wLowPct: 66, rsVsSpy20: 4, rsVsSpy60: 12,
  rsVsQqq20: 3, rsVsQqq60: 9, maxDrawdown60: -6, trendPersistence: 0.9, momentumAcceleration: 1.5, barsAvailable: 300,
};

describe("score bands", () => {
  it("maps boundaries exactly", () => {
    expect(scoreBand(100)).toBe("EXCEPTIONAL");
    expect(scoreBand(85)).toBe("EXCEPTIONAL");
    expect(scoreBand(84)).toBe("STRONG");
    expect(scoreBand(70)).toBe("STRONG");
    expect(scoreBand(69)).toBe("CONSTRUCTIVE");
    expect(scoreBand(55)).toBe("CONSTRUCTIVE");
    expect(scoreBand(54)).toBe("MIXED");
    expect(scoreBand(40)).toBe("MIXED");
    expect(scoreBand(39)).toBe("WEAKENING");
    expect(scoreBand(25)).toBe("WEAKENING");
    expect(scoreBand(24)).toBe("DEFENSIVE");
    expect(scoreBand(0)).toBe("DEFENSIVE");
  });
  it("weights sum to 1", () => {
    expect(Object.values(SCORE_WEIGHTS).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });
});

describe("computePegScore", () => {
  it("scores a strong aligned setup highly", () => {
    const s = computePegScore(base, null);
    expect(s.total).toBeGreaterThanOrEqual(70);
    expect(s.components).toHaveLength(6);
    expect(s.components.every((c) => Number.isFinite(c.score) && c.score >= 0 && c.score <= 100)).toBe(true);
  });
  it("scores a broken setup low", () => {
    const weak: Indicators = { ...base, price: 70, sma20: 80, sma50: 90, sma200: 95, distSma20Pct: -12.5, distSma50Pct: -22, distSma200Pct: -26, roc20: -15, roc60: -30, rsVsSpy60: -18, rsVsSpy20: -8, atrPct: 6.5, maxDrawdown60: -35, momentumAcceleration: -5, rsi14: 22 };
    const s = computePegScore(weak, null);
    expect(s.total).toBeLessThan(35);
  });
  it("handles all-null indicators without NaN", () => {
    const empty = Object.fromEntries(Object.keys(base).map((k) => [k, null])) as unknown as Indicators;
    empty.barsAvailable = 0;
    const s = computePegScore(empty, null);
    expect(Number.isFinite(s.total)).toBe(true);
    expect(s.total).toBeGreaterThanOrEqual(0);
    expect(s.total).toBeLessThanOrEqual(100);
    const c = classifyAll(empty);
    expect(c.trend).toBe("Neutral");
  });
});

describe("market regime", () => {
  it("classifies rising indices as risk on / constructive", () => {
    const up = bars(seq(260, (i) => 100 * 1.001 ** i));
    const r = classifyRegime(["SPY", "QQQ", "IWM"].map((s) => readIndex(s, up)), 0);
    expect(["RISK ON", "CONSTRUCTIVE"]).toContain(r.label);
    expect(r.alignment).toBe("Aligned");
    expect(r.reasons.length).toBeGreaterThan(2);
  });
  it("classifies falling indices as defensive", () => {
    const down = bars(seq(260, (i) => 100 * 0.998 ** i));
    const r = classifyRegime(["SPY", "QQQ", "IWM"].map((s) => readIndex(s, down)), 0);
    expect(r.label).toBe("DEFENSIVE");
  });
  it("returns MIXED with no data", () => {
    expect(classifyRegime([], 0).label).toBe("MIXED");
  });
});

describe("computeIndicators", () => {
  it("never emits NaN/Infinity and reports Unavailable as null", () => {
    const short = bars(seq(25, (i) => 100 + i));
    const i = computeIndicators(short, null, null, null);
    for (const v of Object.values(i)) if (typeof v === "number") expect(Number.isFinite(v)).toBe(true);
    expect(i.sma50).toBeNull();
    expect(i.sma200).toBeNull();
    expect(i.rsVsSpy60).toBeNull();
    expect(i.sma20).not.toBeNull();
  });
  it("computes relative strength against aligned benchmark bars", () => {
    const sym = bars(seq(300, (i) => 100 * 1.002 ** i));
    const bench = bars(seq(300, (i) => 100 * 1.001 ** i));
    const i = computeIndicators(sym, null, bench, bench);
    expect(i.rsVsSpy60!).toBeGreaterThan(0);
    expect(i.rsVsQqq60!).toBeCloseTo(i.rsVsSpy60!);
    expect(i.sma200).not.toBeNull();
  });
});
