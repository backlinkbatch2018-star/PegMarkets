import "server-only";
import { getOpenAI, AI_MODEL } from "./client";
import { ReadSchema, READ_JSON_SCHEMA, MarketSummarySchema, MARKET_JSON_SCHEMA, type AIRead, type AIMarketSummary } from "./schema";
import { sanitizeDeep } from "./sanitize";
import type { Indicators, Classifications, PegScore, MarketRegime, Horizon } from "@/lib/quant/types";

const SYSTEM = `You are the research writer for PEG Markets, a market-intelligence platform for individual traders.
You interpret ONLY the quantitative facts supplied in the user message. You never invent market data, news, earnings, catalysts, or fundamentals.
Philosophy: respect changing market conditions; follow price action rather than narratives; recognize momentum; preserve capital when conditions deteriorate; remain patient when conditions are poor.
Rules:
- Do not provide personalized financial advice. Never say "buy", "sell", "guaranteed", "will rise" or "will fall".
- Use calibrated language: "suggests", "indicates", "currently", "could", "would weaken if", "remains constructive while".
- Distinguish observation (what the numbers show) from inference (what that suggests).
- Reference specific supplied values (e.g. "+8.4 pts vs SPY over 60 days") rather than vague claims.
- Scenarios describe observable evidence, not predictions.
- Be concise and editorial. No bullet symbols, no markdown, no emojis, no headings.
- If a value is null/unavailable, do not mention it as if known.
- Refer to metrics by plain names (e.g. "20-day change", "momentum acceleration", "RS vs SPY over 60 days", "ATR"), never by JSON field names.`;

export interface ReadInput {
  symbol: string;
  name: string;
  horizon: Horizon;
  asOf: string;
  indicators: Indicators;
  classifications: Classifications;
  score: PegScore;
  regime: MarketRegime | null;
}

export async function generateRead(input: ReadInput): Promise<AIRead | null> {
  const openai = getOpenAI();
  if (!openai) return null;
  const horizonNote = { momentum: "a short-term momentum horizon (days)", swing: "a swing horizon (one to several weeks)", position: "a position horizon (weeks to months)" }[input.horizon];
  const payload = {
    symbol: input.symbol,
    name: input.name,
    dataAsOf: input.asOf,
    horizon: horizonNote,
    pegScore: { total: input.score.total, band: input.score.band, components: input.score.components.map((c) => ({ label: c.label, weight: c.weight, subScore: c.score, note: c.note })) },
    classifications: input.classifications,
    indicators: input.indicators,
    marketRegime: input.regime ? { label: input.regime.label, score: input.regime.score, alignment: input.regime.alignment, momentumState: input.regime.momentumState, volatilityState: input.regime.volatilityState, reasons: input.regime.reasons } : null,
  };
  try {
    const res = await openai.responses.create({
      model: AI_MODEL,
      instructions: SYSTEM,
      input: `Write the PEG research read for ${input.symbol} for ${horizonNote}. Facts (JSON):\n${JSON.stringify(payload)}`,
      text: { format: { type: "json_schema", name: "peg_read", strict: true, schema: READ_JSON_SCHEMA } },
      max_output_tokens: 1400,
    });
    const parsed = ReadSchema.safeParse(JSON.parse(res.output_text));
    if (!parsed.success) return null;
    return sanitizeDeep(parsed.data);
  } catch (err) {
    console.warn("[ai] read failed:", err instanceof Error ? err.message : err);
    return null;
  }
}

export async function generateMarketSummary(regime: MarketRegime): Promise<AIMarketSummary | null> {
  const openai = getOpenAI();
  if (!openai) return null;
  try {
    const res = await openai.responses.create({
      model: AI_MODEL,
      instructions: SYSTEM,
      input: `Write a broad-market read from these index facts (JSON):\n${JSON.stringify({ label: regime.label, score: regime.score, alignment: regime.alignment, momentumState: regime.momentumState, volatilityState: regime.volatilityState, reasons: regime.reasons, indices: regime.indices })}`,
      text: { format: { type: "json_schema", name: "peg_market", strict: true, schema: MARKET_JSON_SCHEMA } },
      max_output_tokens: 600,
    });
    const parsed = MarketSummarySchema.safeParse(JSON.parse(res.output_text));
    return parsed.success ? sanitizeDeep(parsed.data) : null;
  } catch (err) {
    console.warn("[ai] market summary failed:", err instanceof Error ? err.message : err);
    return null;
  }
}
