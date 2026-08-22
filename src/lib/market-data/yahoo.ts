import "server-only";
import YahooFinance from "yahoo-finance2";
import { cached, TTL } from "./cache";
import {
  type Bar,
  type HistoryPeriod,
  type MarketContext,
  type MarketDataProvider,
  type Quote,
  type SymbolMatch,
  MarketDataError,
} from "./types";
import { BENCHMARKS } from "@/config/universe";

const yf = new YahooFinance({ suppressNotices: ["yahooSurvey", "ripHistorical"] });

const PERIOD_DAYS: Record<HistoryPeriod, number> = { "1M": 31, "3M": 92, "6M": 183, "1Y": 366, "2Y": 732 };

function toNum(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function mapMarketState(s: unknown): Quote["marketState"] {
  if (typeof s !== "string") return "UNKNOWN";
  if (s.startsWith("PRE")) return "PRE";
  if (s === "REGULAR") return "REGULAR";
  if (s.startsWith("POST")) return "POST";
  if (s === "CLOSED") return "CLOSED";
  return "UNKNOWN";
}

function wrap(err: unknown, symbol?: string): never {
  const msg = err instanceof Error ? err.message : String(err);
  if (/not found|no data|404|Quote not found/i.test(msg)) {
    throw new MarketDataError("NOT_FOUND", `No market data found for ${symbol ?? "symbol"}.`);
  }
  throw new MarketDataError("PROVIDER_UNAVAILABLE", "The market data provider is currently unavailable.");
}

export class YahooProvider implements MarketDataProvider {
  readonly id = "yahoo";
  /** Yahoo data is not guaranteed real-time; treat as possibly delayed. */
  readonly delayed = true;

  async getQuote(symbol: string): Promise<Quote> {
    return cached(`q:${symbol}`, TTL.quote, async () => {
      const q = await yf.quote(symbol).catch((e: unknown) => wrap(e, symbol));
      if (!q || toNum(q.regularMarketPrice) === null) {
        throw new MarketDataError("NOT_FOUND", `No market data found for ${symbol}.`);
      }
      const type = String(q.quoteType ?? "");
      if (!["EQUITY", "ETF"].includes(type)) {
        throw new MarketDataError("UNSUPPORTED_TYPE", `${symbol} is not a supported US stock or ETF.`);
      }
      return {
        symbol: q.symbol,
        name: q.longName ?? q.shortName ?? q.symbol,
        price: q.regularMarketPrice as number,
        change: toNum(q.regularMarketChange) ?? 0,
        changePercent: toNum(q.regularMarketChangePercent) ?? 0,
        previousClose: toNum(q.regularMarketPreviousClose),
        open: toNum(q.regularMarketOpen),
        dayHigh: toNum(q.regularMarketDayHigh),
        dayLow: toNum(q.regularMarketDayLow),
        volume: toNum(q.regularMarketVolume),
        marketCap: toNum(q.marketCap),
        exchange: q.fullExchangeName ?? q.exchange ?? null,
        currency: q.currency ?? "USD",
        quoteType: type,
        marketState: mapMarketState(q.marketState),
        asOf: q.regularMarketTime instanceof Date ? q.regularMarketTime.getTime() : Date.now(),
        delayed: true,
        fiftyTwoWeekHigh: toNum(q.fiftyTwoWeekHigh),
        fiftyTwoWeekLow: toNum(q.fiftyTwoWeekLow),
      };
    });
  }

  async getHistorical(symbol: string, period: HistoryPeriod): Promise<Bar[]> {
    return cached(`h:${symbol}:${period}`, TTL.history, async () => {
      const period1 = new Date(Date.now() - PERIOD_DAYS[period] * 86400 * 1000);
      const res = await yf.chart(symbol, { period1, interval: "1d" }).catch((e: unknown) => wrap(e, symbol));
      const bars: Bar[] = [];
      for (const r of res.quotes ?? []) {
        const o = toNum(r.open), h = toNum(r.high), l = toNum(r.low), c = toNum(r.close);
        if (o === null || h === null || l === null || c === null) continue;
        bars.push({
          time: r.date instanceof Date ? r.date.getTime() : new Date(r.date).getTime(),
          open: o,
          high: h,
          low: l,
          close: c,
          volume: toNum(r.volume) ?? 0,
        });
      }
      bars.sort((a, b) => a.time - b.time);
      return bars;
    });
  }

  async searchSymbols(query: string): Promise<SymbolMatch[]> {
    const q = query.trim().slice(0, 32);
    if (!q) return [];
    return cached(`s:${q.toLowerCase()}`, TTL.search, async () => {
      try {
        const res = await yf.search(q, { quotesCount: 8, newsCount: 0 });
        const out: SymbolMatch[] = [];
        for (const m of res.quotes ?? []) {
          if (!("symbol" in m) || typeof m.symbol !== "string") continue;
          const type = String((m as { quoteType?: string }).quoteType ?? "");
          if (!["EQUITY", "ETF"].includes(type)) continue;
          const exch = String((m as { exchange?: string }).exchange ?? "");
          // Keep US exchanges only.
          if (!/^(NMS|NYQ|NGM|NCM|PCX|ASE|BTS|NAS|NYS|OPR)$/.test(exch)) continue;
          const name = (m as { longname?: string; shortname?: string }).longname ?? (m as { shortname?: string }).shortname ?? m.symbol;
          out.push({ symbol: m.symbol, name, exchange: exch, type });
        }
        return out.slice(0, 6);
      } catch {
        return [];
      }
    });
  }

  async getMarketContext(): Promise<MarketContext> {
    return cached("ctx", TTL.context, async () => {
      const series = await Promise.all(
        BENCHMARKS.map(async (s) => ({ symbol: s, bars: await this.getHistorical(s, "2Y") })),
      );
      const asOf = Math.max(...series.map((s) => s.bars.at(-1)?.time ?? 0));
      return { benchmarks: series, asOf };
    });
  }
}
