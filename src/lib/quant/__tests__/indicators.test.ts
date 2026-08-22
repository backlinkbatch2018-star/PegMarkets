import { describe, it, expect } from "vitest";
import { sma, smaSeries, roc, rsi, atr, relativeStrength, rollingVolatility, maxDrawdown, relativeVolume, trendPersistence, momentumAcceleration, pctFrom } from "../indicators";
import type { Bar } from "@/lib/market-data/types";

const seq = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i));
const bars = (closes: number[]): Bar[] => closes.map((c, i) => ({ time: i * 86400000, open: c, high: c + 1, low: c - 1, close: c, volume: 1000 + i }));

describe("sma", () => {
  it("averages the last n values", () => {
    expect(sma([1, 2, 3, 4, 5], 3)).toBe(4);
  });
  it("returns null with insufficient data", () => {
    expect(sma([1, 2], 3)).toBeNull();
    expect(sma([], 1)).toBeNull();
  });
  it("series aligns with scalar", () => {
    const v = seq(30, (i) => i + 1);
    const s = smaSeries(v, 10);
    expect(s[8]).toBeNull();
    expect(s[29]).toBe(sma(v, 10));
  });
});

describe("roc", () => {
  it("computes percentage change", () => {
    expect(roc([100, 110], 1)).toBeCloseTo(10);
    expect(roc([100, 90, 80], 2)).toBeCloseTo(-20);
  });
  it("handles zero and short arrays", () => {
    expect(roc([0, 10], 1)).toBeNull();
    expect(roc([10], 1)).toBeNull();
  });
});

describe("rsi", () => {
  it("is 100 for monotonic gains and 0 for monotonic losses", () => {
    expect(rsi(seq(20, (i) => 100 + i), 14)).toBe(100);
    expect(rsi(seq(20, (i) => 100 - i), 14)).toBe(0);
  });
  it("is 50 for flat series", () => {
    expect(rsi(seq(20, () => 100), 14)).toBe(50);
  });
  it("stays within bounds and is null when short", () => {
    const v = seq(60, (i) => 100 + Math.sin(i / 3) * 5);
    const r = rsi(v, 14)!;
    expect(r).toBeGreaterThanOrEqual(0);
    expect(r).toBeLessThanOrEqual(100);
    expect(rsi([1, 2, 3], 14)).toBeNull();
  });
});

describe("atr", () => {
  it("equals range for constant-range bars", () => {
    expect(atr(bars(seq(30, () => 100)), 14)).toBeCloseTo(2);
  });
  it("null when insufficient", () => {
    expect(atr(bars([1, 2, 3]), 14)).toBeNull();
  });
});

describe("relative strength", () => {
  it("is the difference in ROC", () => {
    const a = seq(30, (i) => 100 + i * 2); // +~
    const b = seq(30, (i) => 100 + i);
    const rs = relativeStrength(a, b, 20)!;
    expect(rs).toBeCloseTo(roc(a, 20)! - roc(b, 20)!);
    expect(rs).toBeGreaterThan(0);
  });
  it("null when either side is short", () => {
    expect(relativeStrength([1, 2], [1, 2, 3], 2)).toBeNull();
  });
});

describe("volatility / drawdown / volume", () => {
  it("rolling volatility is zero for a flat series", () => {
    expect(rollingVolatility(seq(30, () => 50), 20)).toBe(0);
  });
  it("max drawdown is negative and correct", () => {
    expect(maxDrawdown([100, 120, 90, 110], 10)).toBeCloseTo(-25);
    expect(maxDrawdown([1], 10)).toBeNull();
  });
  it("relative volume compares to prior average", () => {
    const b = bars(seq(25, () => 10));
    b[b.length - 1].volume = 2 * (1000 + 23 - 9.5); // ≈ 2× avg of previous 20
    expect(relativeVolume(b, 20)!).toBeCloseTo(2, 1);
  });
  it("trend persistence and acceleration", () => {
    const up = seq(80, (i) => 100 + i);
    expect(trendPersistence(up, 40, 20)).toBe(1);
    expect(momentumAcceleration(seq(20, (i) => (i < 15 ? 100 : 100 + (i - 14) * 3)), 5)).toBeGreaterThan(0);
    expect(trendPersistence([1, 2], 40, 20)).toBeNull();
  });
  it("pctFrom guards zero reference", () => {
    expect(pctFrom(10, 0)).toBeNull();
    expect(pctFrom(110, 100)).toBeCloseTo(10);
  });
});
