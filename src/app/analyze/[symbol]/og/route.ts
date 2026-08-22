import { normalizeSymbol } from "@/lib/market-data/symbols";
import { computeQuant } from "@/lib/analysis/service";
import { renderOg, ogFallback } from "@/lib/og/client";
import { fmtDate } from "@/lib/quant/format";
export const runtime = "nodejs";
export async function GET(_req: Request, { params }: { params: Promise<{ symbol: string }> }) {
  const { symbol: raw } = await params;
  const symbol = normalizeSymbol(decodeURIComponent(raw));
  if (!symbol) return ogFallback();
  try {
    const q = await computeQuant(symbol, "swing");
    const res = await renderOg({ kind: "share", width: 1200, height: 630, data: { symbol: q.symbol, name: q.name, score: q.score.total, band: q.score.band, regime: q.regime?.label ?? null, trend: q.classifications.trend, momentum: q.classifications.momentum, rs: q.classifications.relativeStrength, risk: q.classifications.risk, asOf: fmtDate(q.quote.asOf) } });
    return res ?? ogFallback();
  } catch { return ogFallback(); }
}
