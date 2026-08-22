import Image from "next/image";
import Link from "next/link";
import type { QuantResult } from "@/lib/analysis/service";
import { Container } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { MarketTerrain, terrainParams } from "@/components/analysis/MarketTerrain";
import { fmtPts } from "@/lib/quant/format";

export function Features({ f, g }: { f: QuantResult | null; g: QuantResult | null }) {
  const terrain = f ? terrainParams(f.indicators, f.classifications, f.score) : null;
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Reveal>
          <div className="mx-auto max-w-[720px] text-center">
            <span className="eyebrow-pill">What you get</span>
            <h2 className="display mt-6 text-[42px] sm:text-[56px] lg:text-[64px]">Everything you need<br /><em>to read the terrain.</em></h2>
          </div>
        </Reveal>

        <div className="mt-16 grid gap-5 lg:grid-cols-3">
          {/* Large: Market Terrain */}
          <Reveal className="lg:col-span-2">
            <div className="relative overflow-hidden rounded-[28px] bg-surface p-7 sm:p-9 h-full">
              <div className="relative z-10 max-w-sm">
                <p className="eyebrow">Market Terrain</p>
                <h3 className="font-serif text-[30px] sm:text-[34px] mt-2 leading-tight">Conditions, rendered as landscape.</h3>
                <p className="mt-3 text-[14px] text-muted leading-relaxed">Elevation follows trend, slope follows momentum, roughness follows volatility and the peak follows relative strength. A visual of the calculated dimensions — never a prediction.</p>
              </div>
              <div className="mt-8 rounded-2xl overflow-hidden border hairline bg-cream">
                {terrain && f ? <MarketTerrain params={terrain} symbol={f.symbol} animate={false} legend={false} /> : <div className="aspect-[960/380] flex items-center justify-center text-[13px] text-muted-2">Terrain unavailable</div>}
              </div>
              {f && <p className="mt-3 text-[11.5px] text-muted-2">Rendered from current {f.symbol} measurements</p>}
            </div>
          </Reveal>

          {/* Small: PEG Score */}
          <Reveal delay={0.08}>
            <div className="relative overflow-hidden rounded-[28px] bg-surface p-7 sm:p-9 h-full flex flex-col">
              <p className="eyebrow">PEG Score</p>
              <h3 className="font-serif text-[30px] mt-2 leading-tight">One number for alignment.</h3>
              <p className="mt-3 text-[14px] text-muted leading-relaxed">Trend, momentum, relative strength, volume, volatility and market regime — weighted into a 0–100 score with every input visible.</p>
              <div className="mt-auto pt-8">
                {f ? (
                  <>
                    <ScoreRing value={f.score.total} />
                    <p className="mt-3 text-[11px] tracking-[0.16em] text-forest font-medium">{f.symbol} · {f.score.band}</p>
                  </>
                ) : <ScoreRing value={null} />}
              </div>
            </div>
          </Reveal>

          {/* Small: Scenario Map */}
          <Reveal delay={0.12}>
            <div className="relative overflow-hidden rounded-[28px] bg-surface p-7 sm:p-9 h-full flex flex-col">
              <p className="eyebrow">Scenario Map</p>
              <h3 className="font-serif text-[30px] mt-2 leading-tight">Three paths, stated plainly.</h3>
              <p className="mt-3 text-[14px] text-muted leading-relaxed">Continuation, stall or break — each described by the evidence that would characterize it, not a guess about which happens.</p>
              <div className="mt-auto pt-8 grid grid-cols-3 gap-2">
                {[["Continuation", "bg-moss"], ["Stall", "bg-gold"], ["Break", "bg-coral"]].map(([l, c]) => (
                  <div key={l} className="rounded-xl bg-cream p-3">
                    <span className={`block h-1.5 w-1.5 rounded-full ${c}`} />
                    <p className="mt-3 text-[11px] font-medium text-ink">{l}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Large: Compare */}
          <Reveal delay={0.08} className="lg:col-span-2">
            <div className="relative overflow-hidden rounded-[28px] bg-surface h-full min-h-[380px]">
              <Image src="/art/market-terrain-02.webp" alt="" fill sizes="(max-width:1024px) 100vw, 66vw" className="object-cover opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/80 to-transparent" />
              <div className="relative z-10 p-7 sm:p-9 max-w-sm">
                <p className="eyebrow">Compare</p>
                <h3 className="font-serif text-[30px] sm:text-[34px] mt-2 leading-tight">Two setups, side by side.</h3>
                <p className="mt-3 text-[14px] text-muted leading-relaxed">Line up PEG Score, momentum, relative strength, volatility and distance from highs — and see which terrain is actually stronger.</p>
                <Link href="/compare" className="btn btn-primary btn-sm mt-6">Open Compare</Link>
              </div>
              {f && g && (
                <div className="absolute right-5 bottom-5 sm:right-8 sm:bottom-8 glass rounded-[22px] p-5 w-[250px] hidden sm:block">
                  {[f, g].map((x) => (
                    <div key={x.symbol} className="flex items-center justify-between py-2 border-b last:border-0 hairline text-[12.5px]">
                      <span className="font-mono font-medium">{x.symbol}</span>
                      <span className="font-mono tabular text-muted">{fmtPts(x.indicators.rsVsSpy60)}</span>
                      <span className="font-serif text-[22px] leading-none">{x.score.total}</span>
                    </div>
                  ))}
                  <p className="mt-2 text-[10.5px] text-muted-2">PEG Score · RS vs SPY 60D</p>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

function ScoreRing({ value }: { value: number | null }) {
  const r = 54, c = 2 * Math.PI * r;
  const pct = value === null ? 0 : value / 100;
  return (
    <div className="relative h-[140px] w-[140px]">
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        <circle cx="70" cy="70" r={r} stroke="rgba(23,23,20,0.1)" strokeWidth="8" fill="none" />
        <circle cx="70" cy="70" r={r} stroke="#687359" strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-serif text-[44px] tracking-[-0.03em]">{value ?? "—"}</div>
    </div>
  );
}
