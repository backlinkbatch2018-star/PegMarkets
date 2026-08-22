/**
 * Deterministic technical indicators.
 * Every function returns `null` when there is insufficient data — never NaN
 * or Infinity. Callers render `null` as "Unavailable".
 */
import type { Bar } from "@/lib/market-data/types";

export type Maybe = number | null;

const finite = (n: number): Maybe => (Number.isFinite(n) ? n : null);

export function sma(values: number[], length: number): Maybe {
  if (length <= 0 || values.length < length) return null;
  let sum = 0;
  for (let i = values.length - length; i < values.length; i++) sum += values[i];
  return finite(sum / length);
}

/** Full SMA series aligned to `values` (null where not yet available). */
export function smaSeries(values: number[], length: number): Maybe[] {
  const out: Maybe[] = new Array(values.length).fill(null);
  if (length <= 0) return out;
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= length) sum -= values[i - length];
    if (i >= length - 1) out[i] = finite(sum / length);
  }
  return out;
}

/** Percent distance of `value` from `reference` (e.g. price vs SMA). */
export function pctFrom(value: Maybe, reference: Maybe): Maybe {
  if (value === null || reference === null || reference === 0) return null;
  return finite(((value - reference) / reference) * 100);
}

/** Rate of change over `n` bars in percent. */
export function roc(values: number[], n: number): Maybe {
  if (n <= 0 || values.length <= n) return null;
  const prev = values[values.length - 1 - n];
  if (prev === 0) return null;
  return finite(((values[values.length - 1] - prev) / prev) * 100);
}

/** Wilder RSI. */
export function rsi(closes: number[], length = 14): Maybe {
  if (closes.length < length + 1) return null;
  let gain = 0, loss = 0;
  for (let i = 1; i <= length; i++) {
    const d = closes[i] - closes[i - 1];
    if (d > 0) gain += d; else loss -= d;
  }
  let avgGain = gain / length, avgLoss = loss / length;
  for (let i = length + 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    avgGain = (avgGain * (length - 1) + Math.max(d, 0)) / length;
    avgLoss = (avgLoss * (length - 1) + Math.max(-d, 0)) / length;
  }
  if (avgLoss === 0) return avgGain === 0 ? 50 : 100;
  const rs = avgGain / avgLoss;
  return finite(100 - 100 / (1 + rs));
}

/** Wilder ATR. */
export function atr(bars: Bar[], length = 14): Maybe {
  if (bars.length < length + 1) return null;
  const tr: number[] = [];
  for (let i = 1; i < bars.length; i++) {
    const b = bars[i], p = bars[i - 1];
    tr.push(Math.max(b.high - b.low, Math.abs(b.high - p.close), Math.abs(b.low - p.close)));
  }
  let a = 0;
  for (let i = 0; i < length; i++) a += tr[i];
  a /= length;
  for (let i = length; i < tr.length; i++) a = (a * (length - 1) + tr[i]) / length;
  return finite(a);
}

/** Annualized close-to-close volatility in percent over trailing `n` bars. */
export function rollingVolatility(closes: number[], n = 20): Maybe {
  if (closes.length < n + 1) return null;
  const rets: number[] = [];
  for (let i = closes.length - n; i < closes.length; i++) {
    if (closes[i - 1] === 0) return null;
    rets.push(Math.log(closes[i] / closes[i - 1]));
  }
  const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
  const variance = rets.reduce((a, b) => a + (b - mean) ** 2, 0) / (rets.length - 1);
  return finite(Math.sqrt(variance) * Math.sqrt(252) * 100);
}

export function highest(values: number[], n: number): Maybe {
  if (n <= 0 || values.length < 1) return null;
  const slice = values.slice(-n);
  return finite(Math.max(...slice));
}

export function lowest(values: number[], n: number): Maybe {
  if (n <= 0 || values.length < 1) return null;
  const slice = values.slice(-n);
  return finite(Math.min(...slice));
}

export function averageVolume(bars: Bar[], n = 20): Maybe {
  if (bars.length < n) return null;
  const slice = bars.slice(-n);
  return finite(slice.reduce((a, b) => a + b.volume, 0) / n);
}

/** Latest volume ÷ trailing average (excludes the latest bar from the average). */
export function relativeVolume(bars: Bar[], n = 20): Maybe {
  if (bars.length < n + 1) return null;
  const avg = averageVolume(bars.slice(0, -1), n);
  const last = bars[bars.length - 1].volume;
  if (avg === null || avg === 0) return null;
  return finite(last / avg);
}

/** Maximum peak-to-trough drawdown in percent over trailing `n` bars (negative number). */
export function maxDrawdown(closes: number[], n = 60): Maybe {
  if (closes.length < 2) return null;
  const slice = closes.slice(-n);
  let peak = slice[0], worst = 0;
  for (const c of slice) {
    if (c > peak) peak = c;
    if (peak > 0) worst = Math.min(worst, ((c - peak) / peak) * 100);
  }
  return finite(worst);
}

/**
 * Relative strength vs a benchmark: difference between the symbol's and the
 * benchmark's rate of change over `n` bars, in percentage points.
 */
export function relativeStrength(symbolCloses: number[], benchCloses: number[], n: number): Maybe {
  const a = roc(symbolCloses, n);
  const b = roc(benchCloses, n);
  if (a === null || b === null) return null;
  return finite(a - b);
}

/** Fraction (0-1) of the last `n` bars closing above the 20-day SMA — measures trend persistence. */
export function trendPersistence(closes: number[], n = 40, maLength = 20): Maybe {
  if (closes.length < n + maLength) return null;
  const ma = smaSeries(closes, maLength);
  let above = 0;
  for (let i = closes.length - n; i < closes.length; i++) {
    const m = ma[i];
    if (m !== null && closes[i] > m) above++;
  }
  return finite(above / n);
}

/** 5-day ROC now minus 5-day ROC five bars ago — positive means momentum is accelerating. */
export function momentumAcceleration(closes: number[], n = 5): Maybe {
  if (closes.length < 2 * n + 1) return null;
  const now = roc(closes, n);
  const before = roc(closes.slice(0, -n), n);
  if (now === null || before === null) return null;
  return finite(now - before);
}

/** Round to `d` decimals, preserving null. */
export function round(v: Maybe, d = 2): Maybe {
  if (v === null) return null;
  const m = 10 ** d;
  return finite(Math.round(v * m) / m);
}
