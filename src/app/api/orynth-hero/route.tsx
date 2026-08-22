/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { OG_MARK } from "@/lib/og/mark";
import { shareCardOptions } from "@/lib/og/ShareCard";
import { ogBackground } from "@/lib/og/background";

export const runtime = "nodejs";

/** 1200×675 Orynth hero. Same brand renderer as the OpenGraph image. */
export async function GET() {
  const [opts, background] = await Promise.all([shareCardOptions(1200, 675), ogBackground()]);
  return new ImageResponse(
    <div style={{ width: 1200, height: 675, display: "flex", position: "relative", background: "#f5f1e8", color: "#171714", fontFamily: "Sans", overflow: "hidden" }}>
      {background && <img src={background} alt="" width={1200} height={675} style={{ position: "absolute", inset: 0, objectFit: "cover", opacity: 0.7 }} />}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(245,241,232,0.9) 0%, rgba(245,241,232,0.6) 55%, rgba(245,241,232,0.15) 100%)", display: "flex" }} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width="1200" height="675" viewBox="0 0 1200 675" fill="none">
        {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M0 ${430 + k * 34} C 300 ${400 + k * 30}, 520 ${480 + k * 28}, 800 ${420 + k * 26} S 1100 ${460 + k * 30}, 1200 ${410 + k * 24}`} stroke="#171714" strokeOpacity={0.12} strokeWidth="1" />)}
      </svg>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "60px 72px", width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <img src={OG_MARK} alt="" width={40} height={40} />
          <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: 3 }}>PEG</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: "Serif", fontSize: 112, lineHeight: 1, letterSpacing: -2 }}>Pinpoint the setup.</span>
          <span style={{ fontFamily: "Serif", fontStyle: "italic", fontSize: 112, lineHeight: 1, letterSpacing: -2 }}>Read the market.</span>
        </div>
        <span style={{ fontSize: 14, letterSpacing: 5, color: "#171714", background: "rgba(245,241,232,0.85)", padding: "10px 18px", borderRadius: 999, alignSelf: "flex-start" }}>AI MARKET INTELLIGENCE</span>
      </div>
    </div>,
    opts,
  );
}
