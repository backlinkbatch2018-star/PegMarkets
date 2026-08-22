import type { Indicators, Classifications, TrendLabel, MomentumLabel, RSLabel, RiskLabel, VolumeLabel, VolatilityLabel, SignalRow } from "./types";

export function classifyTrend(i: Indicators): TrendLabel {
  const { price, sma20, sma50, sma200 } = i;
  if (price === null || sma20 === null || sma50 === null) return "Neutral";
  const a20 = price > sma20, a50 = price > sma50;
  const a200 = sma200 === null ? null : price > sma200;
  const stacked = sma20 > sma50 && (sma200 === null || sma50 > sma200);
  if (a20 && a50 && a200 !== false && stacked) return "Strong";
  if (a20 && a50 && a200 !== false) return "Constructive";
  if (!a20 && !a50 && a200 === false) return "Broken";
  if (!a20 && !a50) return "Weakening";
  return "Neutral";
}

export function classifyMomentum(i: Indicators): MomentumLabel {
  const { roc20, roc5, momentumAcceleration: acc } = i;
  if (roc20 === null) return "Flat";
  if (roc20 > 4 && (acc ?? 0) > 0 && (roc5 ?? 0) > 0) return "Accelerating";
  if (roc20 > 2) return "Positive";
  if (roc20 < -6) return "Negative";
  if (roc20 < -2 || ((roc5 ?? 0) < -2 && (acc ?? 0) < 0)) return "Fading";
  return "Flat";
}

export function classifyRelativeStrength(i: Indicators): RSLabel {
  const rs = i.rsVsSpy60 ?? i.rsVsSpy20;
  if (rs === null) return "In line";
  const short = i.rsVsSpy20 ?? 0;
  if (rs > 10 && short > 0) return "Leading";
  if (rs > 3) return "Outperforming";
  if (rs < -10) return "Weak";
  if (rs < -3) return "Lagging";
  return "In line";
}

export function classifyVolume(i: Indicators): VolumeLabel {
  const rv = i.relativeVolume;
  if (rv === null) return "Normal";
  const up = (i.dailyChangePct ?? 0) >= 0;
  if (rv >= 1.3 && up) return "Confirming";
  if (rv >= 1.5) return "Heavy";
  if (rv < 0.7) return "Light";
  return "Normal";
}

export function classifyVolatility(i: Indicators): VolatilityLabel {
  const a = i.atrPct;
  if (a === null) return "Orderly";
  if (a < 1.5) return "Compressed";
  if (a < 3) return "Orderly";
  if (a < 5) return "Expanding";
  return "Disorderly";
}

export function classifyRisk(i: Indicators): RiskLabel {
  let points = 0;
  const a = i.atrPct ?? 2.5;
  if (a >= 5) points += 3; else if (a >= 3.5) points += 2; else if (a >= 2.5) points += 1;
  const ext = i.distSma20Pct ?? 0;
  if (Math.abs(ext) >= 12) points += 2; else if (Math.abs(ext) >= 7) points += 1;
  const dd = i.maxDrawdown60 ?? 0;
  if (dd <= -25) points += 2; else if (dd <= -15) points += 1;
  const rsi = i.rsi14 ?? 50;
  if (rsi >= 78 || rsi <= 25) points += 1;
  if (points >= 5) return "High";
  if (points >= 3) return "Elevated";
  if (points >= 1) return "Moderate";
  return "Low";
}

export function classifyAll(i: Indicators): Classifications {
  return {
    trend: classifyTrend(i),
    momentum: classifyMomentum(i),
    relativeStrength: classifyRelativeStrength(i),
    risk: classifyRisk(i),
    volume: classifyVolume(i),
    volatility: classifyVolatility(i),
  };
}

type Tone = SignalRow["tone"];
const toneFor = (v: number | null, pos: number, neg: number): Tone =>
  v === null ? "muted" : v >= pos ? "positive" : v <= neg ? "negative" : "neutral";

/** Build the Signal Matrix rows from indicators + classifications. */
export function buildSignalRows(i: Indicators, c: Classifications): SignalRow[] {
  const rsiClass = (v: number | null) =>
    v === null ? "Unavailable" : v >= 75 ? "Overbought" : v >= 60 ? "Strong" : v >= 45 ? "Neutral" : v >= 30 ? "Soft" : "Oversold";
  const rsiTone = (v: number | null): Tone => (v === null ? "muted" : v >= 75 || v < 30 ? "negative" : v >= 60 ? "positive" : "neutral");
  const distHigh = i.distFrom52wHighPct;
  return [
    { key: "trend", label: "Trend Structure", value: null, format: "number", classification: c.trend, tone: c.trend === "Strong" || c.trend === "Constructive" ? "positive" : c.trend === "Neutral" ? "neutral" : "negative", kind: "Classified" },
    { key: "vs20", label: "Price vs 20D", value: i.distSma20Pct, format: "pct", classification: i.distSma20Pct === null ? "Unavailable" : i.distSma20Pct > 8 ? "Extended" : i.distSma20Pct > 0 ? "Above" : "Below", tone: i.distSma20Pct === null ? "muted" : i.distSma20Pct > 8 ? "neutral" : i.distSma20Pct > 0 ? "positive" : "negative", kind: "Calculated" },
    { key: "vs50", label: "Price vs 50D", value: i.distSma50Pct, format: "pct", classification: i.distSma50Pct === null ? "Unavailable" : i.distSma50Pct > 0 ? "Above" : "Below", tone: toneFor(i.distSma50Pct, 0.0001, -0.0001), kind: "Calculated" },
    { key: "vs200", label: "Price vs 200D", value: i.distSma200Pct, format: "pct", classification: i.distSma200Pct === null ? "Unavailable" : i.distSma200Pct > 0 ? "Above" : "Below", tone: toneFor(i.distSma200Pct, 0.0001, -0.0001), kind: "Calculated" },
    { key: "roc20", label: "20D Momentum", value: i.roc20, format: "pct", classification: c.momentum, tone: toneFor(i.roc20, 2, -2), kind: "Calculated" },
    { key: "roc60", label: "60D Momentum", value: i.roc60, format: "pct", classification: i.roc60 === null ? "Unavailable" : i.roc60 > 10 ? "Strong" : i.roc60 > 0 ? "Positive" : i.roc60 > -10 ? "Soft" : "Weak", tone: toneFor(i.roc60, 0.0001, -0.0001), kind: "Calculated" },
    { key: "rs", label: "Relative Strength vs SPY", value: i.rsVsSpy60, format: "pctpts", classification: c.relativeStrength, tone: toneFor(i.rsVsSpy60, 3, -3), kind: "Calculated" },
    { key: "rsi", label: "RSI (14)", value: i.rsi14, format: "number", classification: rsiClass(i.rsi14), tone: rsiTone(i.rsi14), kind: "Calculated" },
    { key: "atr", label: "ATR (14)", value: i.atrPct, format: "pctabs", classification: c.volatility, tone: c.volatility === "Disorderly" ? "negative" : c.volatility === "Expanding" ? "neutral" : "positive", kind: "Calculated" },
    { key: "rvol", label: "Relative Volume", value: i.relativeVolume, format: "ratio", classification: c.volume, tone: c.volume === "Confirming" ? "positive" : c.volume === "Heavy" ? "negative" : "neutral", kind: "Calculated" },
    { key: "dist52", label: "Distance from 52W High", value: distHigh, format: "pct", classification: distHigh === null ? "Unavailable" : distHigh > -3 ? "At highs" : distHigh > -10 ? "Near highs" : distHigh > -25 ? "Pulled back" : "Far from highs", tone: distHigh === null ? "muted" : distHigh > -10 ? "positive" : distHigh > -25 ? "neutral" : "negative", kind: "Calculated" },
  ];
}
