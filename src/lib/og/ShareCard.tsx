/* eslint-disable @next/next/no-img-element */
import { OG_MARK } from "@/lib/og/mark";
import type { ImageResponseOptions } from "next/server";
import { loadFonts } from "./fonts";

export interface ShareCardData {
  symbol: string;
  name: string;
  score: number;
  band: string;
  regime: string | null;
  trend: string;
  momentum: string;
  rs: string;
  risk: string;
  asOf: string;
  background?: string; // data URL
}

const arrow = (label: string) => {
  const l = label.toLowerCase();
  if (/strong|accelerating|positive|leading|outperforming|constructive|low/.test(l)) return "↑";
  if (/weak|broken|fading|negative|lagging|high|elevated/.test(l)) return "↓";
  return "→";
};

export async function shareCardOptions(width = 1200, height = 675): Promise<ImageResponseOptions> {
  const f = await loadFonts();
  return {
    width,
    height,
    fonts: [
      { name: "Serif", data: f.serif as ArrayBuffer, style: "normal", weight: 400 },
      { name: "Serif", data: f.serifItalic as ArrayBuffer, style: "italic", weight: 400 },
      { name: "Sans", data: f.sans as ArrayBuffer, style: "normal", weight: 400 },
      { name: "Sans", data: f.sansBold as ArrayBuffer, style: "normal", weight: 600 },
    ],
  };
}

export function ShareCard({ d, width = 1200, height = 675 }: { d: ShareCardData; width?: number; height?: number }) {
  const dims = [["Trend", d.trend], ["Momentum", d.momentum], ["Relative Strength", d.rs], ["Risk", d.risk]];
  return (
    <div style={{ width, height, display: "flex", background: "#f5f1e8", color: "#171714", fontFamily: "Sans", position: "relative", overflow: "hidden" }}>
      {d.background && <img src={d.background} alt="" width={width} height={height} style={{ position: "absolute", inset: 0, objectFit: "cover", opacity: 0.55 }} />}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(245,241,232,0.96) 0%, rgba(245,241,232,0.92) 55%, rgba(245,241,232,0.35) 100%)", display: "flex" }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 64px", width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <img src={OG_MARK} alt="" width={30} height={30} />
            <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: 2 }}>PEG</span>
          </div>
          <span style={{ fontSize: 14, letterSpacing: 3, color: "#68655e" }}>AI MARKET INTELLIGENCE</span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 56 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 15, letterSpacing: 3, color: "#68655e" }}>PEG SCORE</span>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 14 }}>
              <span style={{ fontFamily: "Serif", fontSize: 200, lineHeight: 0.85, letterSpacing: -8 }}>{d.score}</span>
              <span style={{ fontSize: 20, color: "#68655e", marginBottom: 14 }}>/ 100</span>
            </div>
            <span style={{ marginTop: 14, fontSize: 16, letterSpacing: 4, color: "#687359", fontWeight: 600 }}>{d.band}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
            <span style={{ fontSize: 64, fontWeight: 600, letterSpacing: -2, lineHeight: 1 }}>{d.symbol}</span>
            <span style={{ fontSize: 20, color: "#68655e" }}>{d.name}</span>
            {d.regime && <span style={{ marginTop: 8, fontSize: 14, letterSpacing: 3, color: "#68655e" }}>MARKET REGIME · {d.regime}</span>}
            <div style={{ display: "flex", gap: 28, marginTop: 22 }}>
              {dims.map(([l, v]) => (
                <div key={l} style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontSize: 11, letterSpacing: 2.5, color: "#8f8b82" }}>{l.toUpperCase()}</span>
                  <span style={{ fontSize: 22, marginTop: 4, display: "flex", gap: 6 }}><span style={{ color: "#687359" }}>{arrow(v)}</span>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <span style={{ fontFamily: "Serif", fontSize: 30, lineHeight: 1.05 }}>Pinpoint the setup.&nbsp;<span style={{ fontStyle: "italic" }}>Read the market.</span></span>
          <span style={{ fontSize: 13, color: "#171714", background: "rgba(245,241,232,0.8)", padding: "6px 12px", borderRadius: 999 }}>{d.asOf} · pegmarkets.com · not investment advice</span>
        </div>
      </div>
    </div>
  );
}
