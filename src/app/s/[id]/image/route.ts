import { getShare } from "@/lib/share/store";
import { renderOg, ogFallback } from "@/lib/og/client";
import { fmtDate } from "@/lib/quant/format";
export const runtime = "nodejs";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getShare(id);
  if (!s) return new Response("Not found", { status: 404 });
  const res = await renderOg({ kind: "share", data: { symbol: s.symbol, name: s.name, score: s.score.total, band: s.score.band, regime: s.regime?.label ?? null, trend: s.classifications.trend, momentum: s.classifications.momentum, rs: s.classifications.relativeStrength, risk: s.classifications.risk, asOf: fmtDate(s.asOf) } });
  return res ?? ogFallback();
}
