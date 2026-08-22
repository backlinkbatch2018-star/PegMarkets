import type { Maybe } from "./indicators";

export const UNAVAILABLE = "Unavailable";

export function fmtPrice(v: Maybe, currency = "USD"): string {
  if (v === null) return UNAVAILABLE;
  return new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
}
export function fmtPct(v: Maybe, opts: { sign?: boolean; digits?: number } = {}): string {
  if (v === null) return UNAVAILABLE;
  const { sign = true, digits = 2 } = opts;
  const s = v.toFixed(digits);
  return `${sign && v > 0 ? "+" : ""}${s}%`;
}
export function fmtPts(v: Maybe, digits = 1): string {
  if (v === null) return UNAVAILABLE;
  return `${v > 0 ? "+" : ""}${v.toFixed(digits)} pts`;
}
export function fmtRatio(v: Maybe): string {
  return v === null ? UNAVAILABLE : `${v.toFixed(2)}×`;
}
export function fmtNum(v: Maybe, digits = 1): string {
  return v === null ? UNAVAILABLE : v.toFixed(digits);
}
export function fmtCompact(v: Maybe): string {
  if (v === null) return UNAVAILABLE;
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v);
}
export function fmtSignal(value: Maybe, format: "pct" | "pctabs" | "price" | "ratio" | "number" | "pctpts"): string {
  switch (format) {
    case "pct": return fmtPct(value);
    case "pctabs": return fmtPct(value, { sign: false });
    case "price": return fmtPrice(value);
    case "ratio": return fmtRatio(value);
    case "pctpts": return fmtPts(value);
    default: return fmtNum(value);
  }
}
export function fmtTimestamp(ms: number, tz = "America/New_York"): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: tz, timeZoneName: "short" }).format(new Date(ms));
}
export function fmtDate(ms: number, tz = "America/New_York"): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: tz }).format(new Date(ms));
}
