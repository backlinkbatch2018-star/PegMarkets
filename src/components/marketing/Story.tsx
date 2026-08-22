import Image from "next/image";
import type { QuantResult } from "@/lib/analysis/service";
import { Container } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { fmtPct, fmtPts } from "@/lib/quant/format";

export function Story({ f }: { f: QuantResult | null }) {
  const i = f?.indicators;
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Reveal>
          <div className="mx-auto max-w-[720px] text-center">
            <span className="eyebrow-pill">Why we built this</span>
            <h2 className="display mt-6 text-[42px] sm:text-[56px] lg:text-[64px]">Markets move quickly.<br /><em>Reading them clearly is harder.</em></h2>
            <p className="mt-5 text-[16px] sm:text-[17px] leading-relaxed text-muted max-w-[560px] mx-auto">Price tells a story, but only when trend, momentum, relative strength and risk are viewed together.</p>
          </div>
        </Reveal>

        <div className="mt-16 sm:mt-24 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16 items-center">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] shadow-lift">
              <Image src="/art/market-terrain-01.webp" alt="Aerial layered terrain" fill sizes="(max-width:1024px) 100vw, 60vw" className="object-cover" />
              <div className="absolute left-5 right-5 bottom-5 sm:left-8 sm:right-auto sm:bottom-8 sm:w-[340px] glass rounded-[22px] p-6">
                <div className="flex items-center justify-between">
                  <p className="eyebrow">Momentum{f ? ` · ${f.symbol}` : ""}</p>
                  <span className="flex gap-1">{["D", "W", "M"].map((k, idx) => <span key={k} className={`h-6 w-6 rounded-full text-[10px] inline-flex items-center justify-center ${idx === 1 ? "bg-ink text-cream" : "text-muted"}`}>{k}</span>)}</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div><p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-2">20D change</p><p className="font-mono tabular text-[26px] text-ink">{fmtPct(i?.roc20 ?? null)}</p></div>
                  <div><p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-2">60D change</p><p className="font-mono tabular text-[26px] text-ink">{fmtPct(i?.roc60 ?? null)}</p></div>
                </div>
                <MomentumBars bars={f?.bars.slice(-28).map((b) => b.close) ?? []} />
                <p className="mt-3 text-[11.5px] text-muted">RS vs SPY {fmtPts(i?.rsVsSpy60 ?? null)} · acceleration {fmtPts(i?.momentumAcceleration ?? null)}</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <span className="eyebrow">The problem</span>
            <h3 className="display mt-4 text-[36px] sm:text-[44px]">Information is everywhere.<br /><em>Clarity isn&apos;t.</em></h3>
            <p className="mt-5 text-[15.5px] leading-relaxed text-muted">Every ticker comes with a flood of opinion, headlines and noise. What actually matters is observable: where price sits relative to its averages, whether momentum is building or fading, whether the stock is leading or lagging the market, and how much risk the current environment is carrying.</p>
            <p className="mt-4 text-[15.5px] leading-relaxed text-muted">PEG computes those dimensions from real data, scores their alignment, and writes the read in plain language — so you see the setup before you form a story about it.</p>
          </Reveal>
        </div>

        <div className="mt-16 sm:mt-24 grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16 items-center">
          <Reveal className="order-2 lg:order-1">
            <span className="eyebrow">The reality</span>
            <h3 className="display mt-4 text-[36px] sm:text-[44px]">Conditions change.<br /><em>Your read should too.</em></h3>
            <p className="mt-5 text-[15.5px] leading-relaxed text-muted">A setup that works in a risk-on tape can fail quietly when the broad market turns. PEG reads SPY, QQQ and IWM alongside every symbol, so the market regime is always part of the picture — and so you know when patience, not action, is the edge.</p>
          </Reveal>
          <Reveal delay={0.1} className="order-1 lg:order-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] shadow-lift">
              <Image src="/art/regime-landscape.webp" alt="Highland plateau with fog" fill sizes="(max-width:1024px) 100vw, 60vw" className="object-cover" />
              <div className="absolute left-5 top-5 glass rounded-full px-4 py-2 text-[11.5px] uppercase tracking-[0.12em] text-ink flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-moss" />Market regime</div>
              <div className="absolute right-5 bottom-5 sm:right-8 sm:bottom-8 glass rounded-[22px] p-6 w-[260px]">
                <p className="eyebrow">Today</p>
                <p className="display mt-2 text-[36px] leading-none">{f?.regime ? titleCase(f.regime.label) : "Unavailable"}</p>
                <div className="mt-4 space-y-1.5 text-[12px] text-muted">
                  {(f?.regime?.indices ?? []).map((ix) => (
                    <div key={ix.symbol} className="flex justify-between"><span className="font-mono">{ix.symbol}</span><span className={`font-mono tabular ${(ix.roc20 ?? 0) >= 0 ? "text-forest" : "text-coral"}`}>{fmtPct(ix.roc20)} 20D</span></div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

function MomentumBars({ bars }: { bars: number[] }) {
  if (bars.length < 2) return <div className="mt-4 h-14 rounded bg-surface-2" />;
  const rets = bars.slice(1).map((c, i) => ((c - bars[i]) / bars[i]) * 100);
  const max = Math.max(...rets.map(Math.abs), 0.5);
  return (
    <div className="mt-4 flex h-14 items-end gap-[3px]">
      {rets.map((r, i) => (
        <span key={i} className={`flex-1 rounded-sm ${r >= 0 ? "bg-moss" : "bg-coral/80"}`} style={{ height: `${Math.max(6, (Math.abs(r) / max) * 100)}%` }} />
      ))}
    </div>
  );
}
function titleCase(s: string) { return s.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase()); }
