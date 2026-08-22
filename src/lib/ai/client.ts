import "server-only";
import OpenAI from "openai";

let client: OpenAI | null = null;

export function getOpenAI(): OpenAI | null {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  if (!client) client = new OpenAI({ apiKey: key, timeout: 25_000, maxRetries: 1 });
  return client;
}

export const AI_MODEL = process.env.OPENAI_MODEL || "gpt-5.4-mini";
