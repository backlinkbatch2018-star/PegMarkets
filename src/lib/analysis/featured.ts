import "server-only";
import { computeQuant, type QuantResult } from "./service";

/** Real data used for marketing compositions. Returns null when unavailable. */
export async function getFeatured(symbol = "NVDA"): Promise<QuantResult | null> {
  try {
    return await computeQuant(symbol, "swing");
  } catch (err) {
    console.warn("[featured] unavailable:", err instanceof Error ? err.message : err);
    return null;
  }
}
