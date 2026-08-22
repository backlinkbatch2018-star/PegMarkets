import { ImageResponse } from "next/og";
import { OG_MARK } from "@/lib/og/mark";
import { shareCardOptions } from "@/lib/og/ShareCard";
import { ogBackground } from "@/lib/og/background";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "PEG Markets — Pinpoint the setup. Read the market.";

export default async function Image() {
  const [opts, background] = await Promise.all([shareCardOptions(1200, 630), ogBackground()]);
  return new ImageResponse(
    <div style={{ width: 1200, height: 630, display: "flex", position: "relative", background: "#f5f1e8", color: "#171714", fontFamily: "Sans", overflow: "hidden" }}>
      {background && <img src={background} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0, objectFit: "cover", opacity: 0.7 }} />}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(245,241,232,0.85) 0%, rgba(245,241,232,0.55) 60%, rgba(245,241,232,0.2) 100%)", display: "flex" }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 72px", width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img src={OG_MARK} alt="" width={34} height={34} />
          <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: 2 }}>PEG</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 14, letterSpacing: 4, color: "#68655e" }}>AI MARKET INTELLIGENCE</span>
          <span style={{ fontFamily: "Serif", fontSize: 104, lineHeight: 1, marginTop: 18, letterSpacing: -2 }}>Pinpoint the setup.</span>
          <span style={{ fontFamily: "Serif", fontStyle: "italic", fontSize: 104, lineHeight: 1, letterSpacing: -2 }}>Read the market.</span>
        </div>
        <span style={{ fontSize: 16, color: "#68655e" }}>pegmarkets.com</span>
      </div>
    </div>,
    opts,
  );
}
