export interface Quote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  previousClose: number | null;
  open: number | null;
  dayHigh: number | null;
  dayLow: number | null;
  volume: number | null;
  marketCap: number | null;
  exchange: string | null;
  currency: string;
  quoteType: string;
  marketState: "PRE" | "REGULAR" | "POST" | "CLOSED" | "UNKNOWN";
  /** Unix ms of the latest quote. */
  asOf: number;
  /** True if the provider does not guarantee real-time data. */
  delayed: boolean;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
}

export interface Bar {
  /** Unix ms, start of session (UTC). */
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type HistoryPeriod = "1M" | "3M" | "6M" | "1Y" | "2Y";

export interface SymbolMatch {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

export interface BenchmarkSeries {
  symbol: string;
  bars: Bar[];
}

export interface MarketContext {
  benchmarks: BenchmarkSeries[];
  asOf: number;
}

export interface MarketDataProvider {
  readonly id: string;
  readonly delayed: boolean;
  getQuote(symbol: string): Promise<Quote>;
  getHistorical(symbol: string, period: HistoryPeriod): Promise<Bar[]>;
  searchSymbols(query: string): Promise<SymbolMatch[]>;
  getMarketContext(): Promise<MarketContext>;
}

export class MarketDataError extends Error {
  constructor(
    public readonly code:
      | "NOT_FOUND"
      | "INVALID_SYMBOL"
      | "PROVIDER_UNAVAILABLE"
      | "INSUFFICIENT_HISTORY"
      | "UNSUPPORTED_TYPE",
    message: string,
  ) {
    super(message);
    this.name = "MarketDataError";
  }
}
