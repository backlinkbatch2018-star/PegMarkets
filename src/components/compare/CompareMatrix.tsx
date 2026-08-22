import Link from "next/link";
import type { QuantResult } from "@/lib/analysis/service";
import { fmtPct, fmtPts, fmtRatio, fmtPrice } from "@/lib/quant/format";
import { labelTone, toneText } from "@/components/ui/Tone";

type Row = { label: string; render: (q: QuantResult) => { text: string; tone?: "positive" | "neutral" | "negative" | "muted"; bar?: number | null } };

const rows: Row[] = [
  { label: "PEG Score", render: (q) => ({ text: `${q.score.total} · ${q.score.band}`, tone: labelTone(q.score.band), bar: q.score.total }) },
  { label: "Price trend", render: (q) => ({ text: q.classifications.trend, tone: labelTone(q.classifications.trend) }) },
  { label: "20D momentum", render: (q) => ({ text: fmtPct(q.indicators.roc20), tone: (q.indicators.roc20 ?? 0) >= 0 ? "positive" : "negative" }) },
  { label: "60D momentum", render: (q) => ({ text: fmtPct(q.indicators.roc60), tone: (q.indicators.roc60 ?? 0) >= 0 ? "positive" : "negative" }) },
  { label: "Relative strength vs SPY", render: (q) => ({ text: `${fmtPts(q.indicators.rsVsSpy60)} · ${q.classifications.relativeStrength}`, tone: labelTone(q.classifications.relativeStrength) }) },
  { label: "ATR (14)", render: (q) => ({ text: `${fmtPct(q.indicators.atrPct, { sign: false })} · ${q.classifications.volatility}`, tone: labelTone(q.classifications.volatility) }) },
  { label: "Relative volume", render: (q) => ({ text: `${fmtRatio(q.indicators.relativeVolume)} · ${q.classifications.volume}`, tone: labelTone(q.classifications.volume) }) },
  { label: "Distance from 52W high", render: (q) => ({ text: fmtPct(q.indicators.distFrom52wHighPct), tone: (q.indicators.distFrom52wHighPct ?? -100) > -10 ? "positive" : (q.indicators.distFrom52wHighPct ?? -100) > -25 ? "neutral" : "negative" }) },
  { label: "Market regime sensitivity", render: (q) => { const s = q.score.components.find((c) => c.key === "regime")?.score ?? null; const r = q.indicators.rsVsSpy60; const txt = r === null ? "Unavailable" : Math.abs(r) < 3 ? "Moves with market" : r > 0 ? "Leads the market" : "Lags the market"; return { text: `${txt}${s !== null ? ` · regime ${s}/100` : ""}`, tone: r === null ? "muted" : r > 0 ? "positive" : "neutral" }; } },
];

export function CompareMatrix({ items }: { items: QuantResult[] }) {
  const cols = `minmax(160px,1.2fr) repeat(${items.length}, minmax(150px,1fr))`;
  return (
    <div className="overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
      <div className="min-w-[640px]">
        <div className="grid items-end gap-4 border-b hairline pb-5" style={{ gridTemplateColumns: cols }}>
          <span className="eyebrow">Dimension</span>
          {items.map((q) => (
            <div key={q.symbol}>
              <Link href={`/analyze/${q.symbol}`} className="font-sans text-[28px] font-semibold tracking-[-0.02em] text-ink hover:underline underline-offset-4">{q.symbol}</Link>
              <p className="text-[12px] text-muted truncate">{q.name}</p>
              <p className="mt-1 font-mono tabular text-[13px]">{fmtPrice(q.quote.price)} <span className={q.quote.changePercent >= 0 ? "text-forest" : "text-coral"}>{fmtPct(q.quote.changePercent)}</span></p>
            </div>
          ))}
        </div>
        {rows.map((r) => (
          <div key={r.label} className="grid items-center gap-4 border-b hairline py-4" style={{ gridTemplateColumns: cols }}>
            <span className="text-[13.5px] text-muted">{r.label}</span>
            {items.map((q) => {
              const v = r.render(q);
              return (
                <div key={q.symbol}>
                  <span className={`font-mono tabular text-[13.5px] ${v.tone ? toneText[v.tone] : "text-ink"}`}>{v.text}</span>
                  {typeof v.bar === "number" && <span className="mt-1.5 block h-1 w-full max-w-[120px] rounded-full bg-surface-3 overflow-hidden"><span className="block h-full bg-moss" style={{ width: `${v.bar}%` }} /></span>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
