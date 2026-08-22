import type { Quote, Bar } from "@/lib/market-data/types";
import type { Indicators, Classifications, PegScore, MarketRegime, SignalRow, Horizon } from "@/lib/quant/types";
import type { AIRead } from "@/lib/ai/schema";

export interface Analysis {
  id: string;
  symbol: string;
  name: string;
  horizon: Horizon;
  quote: Quote;
  bars: Bar[];
  indicators: Indicators;
  classifications: Classifications;
  score: PegScore;
  regime: MarketRegime | null;
  signals: SignalRow[];
  read: AIRead;
  readSource: "ai" | "fallback";
  provider: { id: string; delayed: boolean };
  generatedAt: number;
}

/** Compact snapshot persisted for history (no bars). */
export type AnalysisSnapshot = Omit<Analysis, "bars">;

export interface AnalysisUsage {
  used: number;
  limit: number;
  remaining: number;
  resetsAt: number;
  plan: "free" | "pro" | "desk";
}
