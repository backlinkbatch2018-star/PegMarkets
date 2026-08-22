import type { Bar, Quote } from "@/lib/market-data/types";
import * as ind from "./indicators";
import type { Indicators } from "./types";

/** Align benchmark closes to the symbol's dates (by day key) so ROC windows match. */
function alignedCloses(symbolBars: Bar[], benchBars: Bar[]): number[] | null {
  const byDay = new Map<number, number>();
  for (const b of benchBars) byDay.set(dayKey(b.time), b.close);
  const out: number[] = [];
  for (const b of symbolBars) {
    const c = byDay.get(dayKey(b.time));
    if (c === undefined) return null; // misaligned calendars — let caller fall back to raw series
    out.push(c);
  }
  return out;
}
const dayKey = (t: number) => Math.floor(t / 86400000);

export function computeIndicators(bars: Bar[], quote: Quote | null, spyBars: Bar[] | null, qqqBars: Bar[] | null): Indicators {
  const closes = bars.map((b) => b.close);
  const last = bars.at(-1);
  const price = quote?.price ?? last?.close ?? null;

  // If the quote is for a session newer than the last bar, append a synthetic
  // bar so indicators reflect the live session. Otherwise use bar data.
  let effBars = bars;
  let effCloses = closes;
  if (quote && last && quote.asOf - last.time > 20 * 3600 * 1000 && quote.price) {
    const live: Bar = { time: quote.asOf, open: quote.open ?? quote.price, high: quote.dayHigh ?? quote.price, low: quote.dayLow ?? quote.price, close: quote.price, volume: quote.volume ?? 0 };
    effBars = [...bars, live];
    effCloses = [...closes, quote.price];
  }

  const sma20 = ind.sma(effCloses, 20), sma50 = ind.sma(effCloses, 50), sma200 = ind.sma(effCloses, 200);
  const atr14 = ind.atr(effBars, 14);
  const high52 = quote?.fiftyTwoWeekHigh ?? ind.highest(effBars.map((b) => b.high), 252);
  const low52 = quote?.fiftyTwoWeekLow ?? ind.lowest(effBars.map((b) => b.low), 252);

  const spy = spyBars ? alignedCloses(bars, spyBars) ?? spyBars.map((b) => b.close) : null;
  const qqq = qqqBars ? alignedCloses(bars, qqqBars) ?? qqqBars.map((b) => b.close) : null;
  const symCloses = closes; // use bar closes for RS so both sides share the same window

  const prevClose = quote?.previousClose ?? effCloses.at(-2) ?? null;
  const dailyChange = quote ? quote.changePercent : price !== null && prevClose ? ((price - prevClose) / prevClose) * 100 : null;

  const r = ind.round;
  return {
    price: r(price, 2),
    dailyChangePct: r(dailyChange, 2),
    sma20: r(sma20), sma50: r(sma50), sma200: r(sma200),
    distSma20Pct: r(ind.pctFrom(price, sma20)),
    distSma50Pct: r(ind.pctFrom(price, sma50)),
    distSma200Pct: r(ind.pctFrom(price, sma200)),
    roc5: r(ind.roc(effCloses, 5)),
    roc20: r(ind.roc(effCloses, 20)),
    roc60: r(ind.roc(effCloses, 60)),
    rsi14: r(ind.rsi(effCloses, 14), 1),
    atr14: r(atr14),
    atrPct: r(price !== null && atr14 !== null && price !== 0 ? (atr14 / price) * 100 : null),
    avgVolume20: r(ind.averageVolume(bars, 20), 0),
    relativeVolume: r(ind.relativeVolume(effBars, 20)),
    volatility20: r(ind.rollingVolatility(effCloses, 20), 1),
    high20: r(ind.highest(effBars.map((b) => b.high), 20)),
    low20: r(ind.lowest(effBars.map((b) => b.low), 20)),
    high52w: r(high52),
    low52w: r(low52),
    distFrom52wHighPct: r(ind.pctFrom(price, high52)),
    distFrom52wLowPct: r(ind.pctFrom(price, low52)),
    rsVsSpy20: r(spy ? ind.relativeStrength(symCloses, spy, 20) : null),
    rsVsSpy60: r(spy ? ind.relativeStrength(symCloses, spy, 60) : null),
    rsVsQqq20: r(qqq ? ind.relativeStrength(symCloses, qqq, 20) : null),
    rsVsQqq60: r(qqq ? ind.relativeStrength(symCloses, qqq, 60) : null),
    maxDrawdown60: r(ind.maxDrawdown(effCloses, 60), 1),
    trendPersistence: r(ind.trendPersistence(effCloses, 40, 20), 2),
    momentumAcceleration: r(ind.momentumAcceleration(effCloses, 5)),
    barsAvailable: bars.length,
  };
}
