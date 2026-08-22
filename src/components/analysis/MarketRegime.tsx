import type { MarketRegime } from "@/lib/quant/types";
import { fmtPct } from "@/lib/quant/format";

const color: Record<MarketRegime["label"], string> = { "RISK ON": "text-forest", CONSTRUCTIVE: "text-moss", MIXED: "text-gold", DEFENSIVE: "text-coral" };

export function MarketRegimeDisplay({ regime, compact = false }: { regime: MarketRegime | null; compact?: boolean }) {
  if (!regime) {
    return (
      <div>
        <span className="eyebrow">Market Regime</span>
        <p className="display mt-2 text-[36px] text-muted-2">Unavailable</p>
        <p className="mt-2 text-[13px] text-muted">Broad-market benchmark data could not be loaded.</p>
      </div>
    );
  }
  return (
    <div>
      <span className="eyebrow">Market Regime</span>
      <p className={`display mt-2 ${compact ? "text-[40px]" : "text-[52px] sm:text-[64px]"} leading-none ${color[regime.label]}`}>{regime.label}</p>
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-muted">
        <span>Alignment <b className="font-medium text-ink">{regime.alignment}</b></span>
        <span>Momentum <b className="font-medium text-ink">{regime.momentumState}</b></span>
        <span>Volatility <b className="font-medium text-ink">{regime.volatilityState}</b></span>
      </div>
      {!compact && (
        <>
          <ul className="mt-5 space-y-1.5 text-[13.5px] leading-relaxed text-ink-2 max-w-md">
            {regime.reasons.slice(0, 3).map((r) => <li key={r} className="flex gap-2.5"><span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-moss" />{r}</li>)}
          </ul>
          <div className="mt-6 flex gap-6">
            {regime.indices.map((ix) => (
              <div key={ix.symbol} className="text-[12px]">
                <p className="text-muted-2 tracking-[0.1em]">{ix.symbol}</p>
                <p className={`font-mono tabular ${(ix.dailyChangePct ?? 0) >= 0 ? "text-forest" : "text-coral"}`}>{fmtPct(ix.dailyChangePct)}</p>
                <p className="text-muted">{ix.aboveSma50 === null ? "—" : ix.aboveSma50 ? "above 50D" : "below 50D"}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
