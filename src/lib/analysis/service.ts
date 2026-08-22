import "server-only";
import { getMarketData, MarketDataError, type Bar } from "@/lib/market-data";
import { computeIndicators, classifyAll, buildSignalRows, computePegScore, readIndex, classifyRegime } from "@/lib/quant";
import type { Horizon, MarketRegime } from "@/lib/quant/types";
import { generateRead } from "@/lib/ai/read";
import { buildFallbackRead } from "./fallback";
import type { Analysis } from "./types";
import { cached } from "@/lib/market-data/cache";
import { nanoid } from "nanoid";

const MIN_BARS = 30;

export async function getMarketRegime(): Promise<MarketRegime | null> {
  try {
    const ctx = await getMarketData().getMarketContext();
    const reads = ctx.benchmarks.filter((b) => b.bars.length >= 30).map((b) => readIndex(b.symbol, b.bars));
    return classifyRegime(reads, ctx.asOf);
  } catch (err) {
    console.warn("[regime] unavailable:", err instanceof Error ? err.message : err);
    return null;
  }
}

export type QuantResult = Omit<Analysis, "read" | "readSource" | "id">;

/** Quantitative core only — no AI. Cached briefly per symbol. */
export async function computeQuant(symbol: string, horizon: Horizon): Promise<QuantResult> {
  return cached(`quant:${symbol}:${horizon}`, 60_000, async () => {
    const md = getMarketData();
    const [quote, bars, ctx] = await Promise.all([
      md.getQuote(symbol),
      md.getHistorical(symbol, "2Y"),
      md.getMarketContext().catch(() => null),
    ]);
    if (bars.length < MIN_BARS) {
      throw new MarketDataError("INSUFFICIENT_HISTORY", `${symbol} has fewer than ${MIN_BARS} sessions of history, which is not enough to compute a reliable read.`);
    }
    const spy = ctx?.benchmarks.find((b) => b.symbol === "SPY")?.bars ?? null;
    const qqq = ctx?.benchmarks.find((b) => b.symbol === "QQQ")?.bars ?? null;
    const regime = ctx ? classifyRegime(ctx.benchmarks.filter((b) => b.bars.length >= 30).map((b) => readIndex(b.symbol, b.bars)), ctx.asOf) : null;
    const indicators = computeIndicators(bars, quote, spy, qqq);
    const classifications = classifyAll(indicators);
    const score = computePegScore(indicators, regime);
    const signals = buildSignalRows(indicators, classifications);
    return {
      symbol: quote.symbol,
      name: quote.name,
      horizon,
      quote,
      bars: trimBars(bars),
      indicators,
      classifications,
      score,
      regime,
      signals,
      provider: { id: md.id, delayed: md.delayed },
      generatedAt: Date.now(),
    };
  });
}

/** Keep roughly one year of bars for the chart payload. */
function trimBars(bars: Bar[]): Bar[] {
  return bars.length > 270 ? bars.slice(-270) : bars;
}

const ANALYSIS_TTL = 10 * 60 * 1000;

/** Full analysis (quant + read). Cached so refreshes and share links reuse the same read. */
export async function analyzeSymbol(symbol: string, horizon: Horizon, opts: { ai?: boolean } = {}): Promise<Analysis> {
  return cached(`analysis:${symbol}:${horizon}:${opts.ai === false ? "noai" : "ai"}`, ANALYSIS_TTL, () => analyzeUncached(symbol, horizon, opts));
}

async function analyzeUncached(symbol: string, horizon: Horizon, opts: { ai?: boolean }): Promise<Analysis> {
  const q = await computeQuant(symbol, horizon);
  let read = null;
  if (opts.ai !== false) {
    read = await generateRead({
      symbol: q.symbol,
      name: q.name,
      horizon,
      asOf: new Date(q.quote.asOf).toISOString(),
      indicators: q.indicators,
      classifications: q.classifications,
      score: q.score,
      regime: q.regime,
    });
  }
  const fallback = read === null;
  return {
    id: nanoid(12),
    ...q,
    read: read ?? buildFallbackRead(q.symbol, q.indicators, q.classifications, q.score, q.regime),
    readSource: fallback ? "fallback" : "ai",
  };
}
