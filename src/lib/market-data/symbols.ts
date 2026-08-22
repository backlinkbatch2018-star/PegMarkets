/** Strict US ticker validation. Allows class shares like BRK-B / BF.B. */
const TICKER_RE = /^[A-Z]{1,5}([.-][A-Z]{1,2})?$/;

export function normalizeSymbol(input: string): string | null {
  const s = input.trim().toUpperCase().replace(/\s+/g, "");
  if (!s || s.length > 8) return null;
  if (!TICKER_RE.test(s)) return null;
  return s;
}

export function isValidSymbol(input: string): boolean {
  return normalizeSymbol(input) !== null;
}
