/**
 * PEG tracked universe.
 * A curated set of liquid, widely followed US symbols used by Market Pulse.
 * PEG does not scan every US-listed stock — only these symbols are ranked.
 */
export const TRACKED_UNIVERSE: { symbol: string; name: string; group: string }[] = [
  { symbol: "NVDA", name: "NVIDIA", group: "Semiconductors" },
  { symbol: "AMD", name: "Advanced Micro Devices", group: "Semiconductors" },
  { symbol: "AVGO", name: "Broadcom", group: "Semiconductors" },
  { symbol: "TSM", name: "Taiwan Semiconductor", group: "Semiconductors" },
  { symbol: "MU", name: "Micron", group: "Semiconductors" },
  { symbol: "AAPL", name: "Apple", group: "Mega-cap Tech" },
  { symbol: "MSFT", name: "Microsoft", group: "Mega-cap Tech" },
  { symbol: "GOOGL", name: "Alphabet", group: "Mega-cap Tech" },
  { symbol: "AMZN", name: "Amazon", group: "Mega-cap Tech" },
  { symbol: "META", name: "Meta Platforms", group: "Mega-cap Tech" },
  { symbol: "TSLA", name: "Tesla", group: "Autos & Energy" },
  { symbol: "PLTR", name: "Palantir", group: "Software" },
  { symbol: "CRWD", name: "CrowdStrike", group: "Software" },
  { symbol: "NFLX", name: "Netflix", group: "Media" },
  { symbol: "COST", name: "Costco", group: "Consumer" },
  { symbol: "JPM", name: "JPMorgan Chase", group: "Financials" },
  { symbol: "GS", name: "Goldman Sachs", group: "Financials" },
  { symbol: "XOM", name: "Exxon Mobil", group: "Energy" },
  { symbol: "LLY", name: "Eli Lilly", group: "Healthcare" },
  { symbol: "UNH", name: "UnitedHealth", group: "Healthcare" },
  { symbol: "COIN", name: "Coinbase", group: "Financials" },
  { symbol: "UBER", name: "Uber", group: "Platforms" },
  { symbol: "SHOP", name: "Shopify", group: "Software" },
  { symbol: "ORCL", name: "Oracle", group: "Software" },
];

export const BENCHMARKS = ["SPY", "QQQ", "IWM"] as const;
export type Benchmark = (typeof BENCHMARKS)[number];

/** Symbols shown as quick examples in the search input. */
export const EXAMPLE_SYMBOLS = ["NVDA", "TSLA", "PLTR", "AMD", "META", "AAPL"];
