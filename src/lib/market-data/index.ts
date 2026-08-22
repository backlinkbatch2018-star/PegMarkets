import "server-only";
import type { MarketDataProvider } from "./types";
import { YahooProvider } from "./yahoo";

export * from "./types";
export { normalizeSymbol, isValidSymbol } from "./symbols";

let provider: MarketDataProvider | null = null;

/**
 * Resolve the configured market-data provider.
 * MARKET_DATA_PROVIDER=yahoo (default). Additional providers (polygon, finnhub,
 * twelvedata) can be registered here and selected via environment variables
 * without touching the rest of the application.
 */
export function getMarketData(): MarketDataProvider {
  if (provider) return provider;
  const id = (process.env.MARKET_DATA_PROVIDER ?? "yahoo").toLowerCase();
  switch (id) {
    case "yahoo":
    default:
      provider = new YahooProvider();
  }
  return provider;
}
