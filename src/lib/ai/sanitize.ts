const BANNED = /\b(buy|sell|guaranteed|guarantee|will rise|will fall|will go up|will go down|price target)\b/gi;

/** Strip markup and replace directive language with calibrated phrasing. */
export function sanitizeText(s: string): string {
  return s
    .replace(/<[^>]*>/g, "")
    .replace(/[*_`#>]/g, "")
    .replace(BANNED, (m) => {
      const l = m.toLowerCase();
      if (l === "buy") return "accumulate exposure";
      if (l === "sell") return "reduce exposure";
      if (l.startsWith("guarantee")) return "expected";
      if (l.includes("rise") || l.includes("up")) return "could strengthen";
      if (l.includes("fall") || l.includes("down")) return "could weaken";
      return "reference level";
    })
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeDeep<T>(value: T): T {
  if (typeof value === "string") return sanitizeText(value) as T;
  if (Array.isArray(value)) return value.map(sanitizeDeep) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = sanitizeDeep(v);
    return out as T;
  }
  return value;
}
