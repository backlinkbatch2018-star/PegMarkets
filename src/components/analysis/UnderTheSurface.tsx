"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Indicators, PegScore, Classifications } from "@/lib/quant/types";
import { fmtPct, fmtPrice, fmtRatio, fmtNum, fmtCompact, fmtPts } from "@/lib/quant/format";

type Row = { label: string; value: string; kind: "Calculated" | "Heuristic" | "AI interpreted" };

export function UnderTheSurface({ i, score, c, readSource }: { i: Indicators; score: PegScore; c: Classifications; readSource: "ai" | "fallback" }) {
  const [open, setOpen] = useState(false);
  const calc: Row[] = [
    ["Price", fmtPrice(i.price)], ["Daily change", fmtPct(i.dailyChangePct)], ["SMA 20", fmtPrice(i.sma20)], ["SMA 50", fmtPrice(i.sma50)], ["SMA 200", fmtPrice(i.sma200)],
    ["Distance from SMA 20", fmtPct(i.distSma20Pct)], ["Distance from SMA 50", fmtPct(i.distSma50Pct)], ["Distance from SMA 200", fmtPct(i.distSma200Pct)],
    ["5-day ROC", fmtPct(i.roc5)], ["20-day ROC", fmtPct(i.roc20)], ["60-day ROC", fmtPct(i.roc60)], ["RSI 14", fmtNum(i.rsi14)], ["ATR 14", fmtPrice(i.atr14)], ["ATR %", fmtPct(i.atrPct, { sign: false })],
    ["20-day avg volume", fmtCompact(i.avgVolume20)], ["Relative volume", fmtRatio(i.relativeVolume)], ["20-day volatility (ann.)", fmtPct(i.volatility20, { sign: false })],
    ["20-day high", fmtPrice(i.high20)], ["20-day low", fmtPrice(i.low20)], ["52-week high", fmtPrice(i.high52w)], ["52-week low", fmtPrice(i.low52w)], ["Distance from 52W high", fmtPct(i.distFrom52wHighPct)], ["Distance from 52W low", fmtPct(i.distFrom52wLowPct)],
    ["RS vs SPY (20D)", fmtPts(i.rsVsSpy20)], ["RS vs SPY (60D)", fmtPts(i.rsVsSpy60)], ["RS vs QQQ (20D)", fmtPts(i.rsVsQqq20)], ["RS vs QQQ (60D)", fmtPts(i.rsVsQqq60)],
    ["Max drawdown (60D)", fmtPct(i.maxDrawdown60)], ["Trend persistence (40D)", i.trendPersistence === null ? "Unavailable" : `${Math.round(i.trendPersistence * 100)}% of sessions above 20D`], ["Momentum acceleration", fmtPts(i.momentumAcceleration)], ["Sessions available", String(i.barsAvailable)],
  ].map(([label, value]) => ({ label, value, kind: "Calculated" as const }));
  const heur: Row[] = [
    ...score.components.map((x) => ({ label: `${x.label} sub-score (${Math.round(x.weight * 100)}%)`, value: `${x.score} → ${x.contribution.toFixed(1)} pts`, kind: "Heuristic" as const })),
    { label: "PEG Score", value: `${score.total} · ${score.band}`, kind: "Heuristic" },
    ...Object.entries(c).map(([k, v]) => ({ label: `${k.replace(/([A-Z])/g, " $1").replace(/^./, (m) => m.toUpperCase())} classification`, value: v as string, kind: "Heuristic" as const })),
  ];
  const ai: Row[] = [{ label: "The Read, Scenario Map, supports & risks", value: readSource === "ai" ? "AI interpreted from the values above" : "Deterministic fallback (AI unavailable)", kind: "AI interpreted" }];

  return (
    <div className="rounded-3xl border hairline bg-cream/60">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between px-6 py-5 text-left" aria-expanded={open}>
        <div>
          <p className="font-serif text-[24px] text-ink">Under the Surface</p>
          <p className="text-[13px] text-muted">Every value behind this brief, labelled by how it was produced.</p>
        </div>
        <ChevronDown size={18} className={`text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="border-t hairline px-6 py-6 grid gap-10 lg:grid-cols-3">
          {[["Calculated", calc, "Computed deterministically from retrieved price and volume data."], ["Heuristic", heur, "Deterministic weighted classifications of the calculated values."], ["AI interpreted", ai, "Language generated from the supplied values only."]].map(([title, rows, desc]) => (
            <div key={title as string}>
              <p className="eyebrow">{title as string}</p>
              <p className="mt-1 mb-4 text-[12px] text-muted-2">{desc as string}</p>
              <dl className="divide-y divide-line">
                {(rows as Row[]).map((r) => (
                  <div key={r.label} className="flex justify-between gap-4 py-2 text-[13px]">
                    <dt className="text-muted">{r.label}</dt>
                    <dd className="font-mono tabular text-ink text-right">{r.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
