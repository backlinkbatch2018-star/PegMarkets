import Image from "next/image";
import Link from "next/link";
import type { QuantResult } from "@/lib/analysis/service";
import { Container } from "@/components/ui/Section";
import { fmtPct } from "@/lib/quant/format";
import { labelTone, toneText } from "@/components/ui/Tone";

export function HeroVisual({ f }: { f: QuantResult | null }) {
  const c = f?.classifications;
  const rows = [
    ["Trend", c?.trend], ["Momentum", c?.momentum], ["Relative Strength", c?.relativeStrength], ["Market Regime", f?.regime?.label ? titleCase(f.regime.label) : undefined],
  ] as const;
  return (
    <Container wide>
      <div className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] aspect-[4/5] sm:aspect-[16/10] lg:aspect-[2/1] bg-surface shadow-lift">
        <Image src="/art/hero-terrain.webp" alt="Editorial terrain landscape representing market conditions" fill priority sizes="(max-width: 1400px) 100vw, 1400px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />

        {/* contour accent */}
        <svg className="absolute inset-0 h-full w-full opacity-60 mix-blend-soft-light" viewBox="0 0 1400 700" preserveAspectRatio="none" aria-hidden="true">
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M0 ${420 + k * 40} C 300 ${380 + k * 30}, 500 ${470 + k * 35}, 800 ${400 + k * 28} S 1200 ${440 + k * 30}, 1400 ${390 + k * 25}`} fill="none" stroke="#fbf9f4" strokeWidth="1" />
          ))}
        </svg>

        {/* top-left contextual label */}
        <div className="absolute left-4 top-4 sm:left-8 sm:top-8 glass rounded-full px-4 py-2 text-[12px] text-ink flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-moss" />
          {f ? <>Reading {f.symbol} · {f.regime ? `${titleCase(f.regime.label)} regime` : "live data"}</> : "Reading the terrain"}
        </div>

        {/* primary score module */}
        <div className="absolute left-4 right-4 bottom-4 sm:left-auto sm:right-8 sm:bottom-8 sm:w-[380px] glass rounded-[24px] p-6 sm:p-7 text-ink">
          <div className="flex items-start justify-between">
            <div>
              <p className="eyebrow">PEG Score</p>
              {f ? (
                <p className="mt-2 flex items-end gap-2"><span className="font-serif text-[72px] leading-[0.85] tracking-[-0.03em]">{f.score.total}</span><span className="mb-1.5 text-[13px] text-muted font-mono">/ 100</span></p>
              ) : (
                <p className="mt-2 font-serif text-[40px] leading-none text-muted-2">Unavailable</p>
              )}
            </div>
            {f && (
              <div className="text-right">
                <p className="font-mono text-[13px] text-muted">{f.symbol}</p>
                <p className={`font-mono text-[13px] ${f.quote.changePercent >= 0 ? "text-forest" : "text-coral"}`}>{fmtPct(f.quote.changePercent)}</p>
                <p className="mt-1 text-[11px] tracking-[0.16em] text-forest font-medium">{f.score.band}</p>
              </div>
            )}
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t hairline pt-4">
            {rows.map(([l, v]) => (
              <div key={l}>
                <dt className="text-[10.5px] uppercase tracking-[0.14em] text-muted-2">{l}</dt>
                <dd className={`mt-0.5 text-[15px] font-medium ${v ? toneText[labelTone(v)] : "text-muted-2"}`}>{v ?? "Unavailable"}</dd>
              </div>
            ))}
          </dl>
          {f && <Link href={`/analyze/${f.symbol}`} className="mt-5 inline-block text-[12.5px] text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink">Open the full {f.symbol} brief →</Link>}
        </div>

        {/* secondary contextual label */}
        {f && f.indicators.rsVsSpy60 !== null && (
          <div className="absolute hidden sm:flex left-8 bottom-8 glass-dark rounded-full px-4 py-2 text-[11.5px] tracking-[0.08em] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-gold mr-2 mt-1.5" /> {f.symbol} vs SPY · {f.indicators.rsVsSpy60 >= 0 ? "+" : ""}{f.indicators.rsVsSpy60.toFixed(1)} pts over 60D
          </div>
        )}
      </div>
      {f && <p className="mt-3 text-center text-[11.5px] text-muted-2">Live composition from real {f.symbol} data · {f.provider.delayed ? "may be delayed" : "real-time"}</p>}
    </Container>
  );
}

function titleCase(s: string) {
  return s.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase());
}
