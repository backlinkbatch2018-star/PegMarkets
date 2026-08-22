import { z } from "zod";

export const ReadSchema = z.object({
  summary: z.string().max(900),
  setup: z.string().max(600),
  supports: z.array(z.string().max(260)).max(4),
  risks: z.array(z.string().max(260)).max(4),
  watchNext: z.array(z.string().max(260)).max(4),
  continuationScenario: z.string().max(400),
  stallScenario: z.string().max(400),
  breakScenario: z.string().max(400),
  plainEnglish: z.string().max(600),
});
export type AIRead = z.infer<typeof ReadSchema>;

/** JSON schema handed to the Responses API (strict mode requires every key). */
export const READ_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary: { type: "string", description: "2–3 sentence read of the current setup grounded in the supplied metrics." },
    setup: { type: "string", description: "One or two sentences naming the type of setup the observable data currently describes." },
    supports: { type: "array", items: { type: "string" }, description: "Exactly three short observations that currently support the setup, each citing a supplied metric." },
    risks: { type: "array", items: { type: "string" }, description: "Exactly three short observations that could weaken the setup, each citing a supplied metric." },
    watchNext: { type: "array", items: { type: "string" }, description: "Two or three observable conditions worth monitoring next." },
    continuationScenario: { type: "string", description: "What observable evidence would characterize continuation for this specific symbol." },
    stallScenario: { type: "string", description: "What observable evidence would characterize a stall for this specific symbol." },
    breakScenario: { type: "string", description: "What observable evidence would characterize a break for this specific symbol." },
    plainEnglish: { type: "string", description: "A plain-English two-sentence explanation for a newer trader." },
  },
  required: ["summary", "setup", "supports", "risks", "watchNext", "continuationScenario", "stallScenario", "breakScenario", "plainEnglish"],
} as const;

export const MarketSummarySchema = z.object({
  summary: z.string().max(700),
  whatMatters: z.array(z.string().max(220)).max(4),
});
export type AIMarketSummary = z.infer<typeof MarketSummarySchema>;

export const MARKET_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary: { type: "string", description: "2–3 sentence read of broad-market conditions from the supplied index metrics." },
    whatMatters: { type: "array", items: { type: "string" }, description: "Three short observable conditions that matter next." },
  },
  required: ["summary", "whatMatters"],
} as const;
