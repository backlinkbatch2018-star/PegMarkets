import { getShare } from "@/lib/share/store";
import { ogRedirect } from "@/lib/og/client";
import { fmtDate } from "@/lib/quant/format";
export const runtime = "nodejs";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getShare(id);
  if (!s) return new Response("Not found", { status: 404 });
  return ogRedirect({ kind: "share", width: 1200, height: 675, data: { symbol: s.symbol, name: s.name, score: s.score.total, band: s.score.band, regime: s.regime?.label ?? null, trend: s.classifications.trend, momentum: s.classifications.momentum, rs: s.classifications.relativeStrength, risk: s.classifications.risk, asOf: fmtDate(s.asOf) } });
}
