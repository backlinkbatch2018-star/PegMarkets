import { ImageResponse } from "next/og";
import { normalizeSymbol } from "@/lib/market-data/symbols";
import { computeQuant } from "@/lib/analysis/service";
import { ShareCard, shareCardOptions } from "@/lib/og/ShareCard";
import { ogBackground } from "@/lib/og/background";
import { fmtDate } from "@/lib/quant/format";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "PEG Markets analysis";

export default async function Image({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol: raw } = await params;
  const symbol = normalizeSymbol(decodeURIComponent(raw));
  const [opts, background] = await Promise.all([shareCardOptions(1200, 630), ogBackground()]);
  try {
    if (!symbol) throw new Error("invalid");
    const q = await computeQuant(symbol, "swing");
    return new ImageResponse(
      <ShareCard height={630} d={{ symbol: q.symbol, name: q.name, score: q.score.total, band: q.score.band, regime: q.regime?.label ?? null, trend: q.classifications.trend, momentum: q.classifications.momentum, rs: q.classifications.relativeStrength, risk: q.classifications.risk, asOf: fmtDate(q.quote.asOf), background }} />,
      opts,
    );
  } catch {
    return new ImageResponse(
      <div style={{ width: 1200, height: 630, display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f1e8", fontFamily: "Serif", fontSize: 72, color: "#171714" }}>PEG Markets</div>,
      opts,
    );
  }
}
