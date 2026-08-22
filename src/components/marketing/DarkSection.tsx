import Image from "next/image";
import type { QuantResult } from "@/lib/analysis/service";
import { Container } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { fmtPct, fmtPrice, fmtPts, fmtRatio } from "@/lib/quant/format";

export function DarkSection({ f }: { f: QuantResult | null }) {
  const i = f?.indicators, c = f?.classifications;
  const cards = [
    { title: "Trend", img: "/art/trend-landscape.webp", caption: "See whether structure is building or deteriorating.", rows: [["vs 20D", fmtPct(i?.distSma20Pct ?? null)], ["vs 50D", fmtPct(i?.distSma50Pct ?? null)], ["vs 200D", fmtPct(i?.distSma200Pct ?? null)]], label: c?.trend },
    { title: "Momentum", img: "/art/momentum-landscape.webp", caption: "Measure whether price movement is accelerating or fading.", rows: [["20D change", fmtPct(i?.roc20 ?? null)], ["60D change", fmtPct(i?.roc60 ?? null)], ["Acceleration", fmtPts(i?.momentumAcceleration ?? null)]], label: c?.momentum },
    { title: "Risk", img: "/art/risk-landscape.webp", caption: "Understand how much conditions are expanding or compressing.", rows: [["ATR 14", i ? `${fmtPrice(i.atr14)} · ${fmtPct(i.atrPct, { sign: false })}` : "Unavailable"], ["Rel. volume", fmtRatio(i?.relativeVolume ?? null)], ["From 52W high", fmtPct(i?.distFrom52wHighPct ?? null)]], label: c?.risk },
  ];
  const facts = [["6", "Core signal families"], ["3", "Market regimes tracked"], ["100%", "Inputs visible"]];
  return (
    <section className="relative bg-deep text-cream py-24 sm:py-32 grain overflow-hidden">
      <Image src="/art/dark-terrain.webp" alt="" fill sizes="100vw" className="object-cover opacity-[0.35]" />
      <div className="absolute inset-0 bg-gradient-to-b from-deep via-deep/70 to-deep" />
      <Container className="relative z-10">
        <Reveal>
          <div className="mx-auto max-w-[720px] text-center">
            <span className="eyebrow-pill !bg-white/5 !border-white/10 !text-cream/70">Market Intelligence</span>
            <h2 className="display mt-6 text-[42px] sm:text-[56px] lg:text-[64px]">Turn market noise<br /><em className="text-gold-2">into a clearer read.</em></h2>
            <p className="mt-5 text-[15.5px] text-cream/60 max-w-[520px] mx-auto">Three lenses, each measured from real price and volume data{f ? ` — shown here for ${f.symbol}` : ""}.</p>
          </div>
        </Reveal>
        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {cards.map((card, k) => (
            <Reveal key={card.title} delay={k * 0.08}>
              <div className="relative overflow-hidden rounded-[26px] aspect-[3/4] border border-white/10">
                <Image src={card.img} alt="" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/20 to-transparent" />
                <div className="absolute left-5 top-5 glass-dark rounded-full px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em]">{card.title}</div>
                <div className="absolute inset-x-5 bottom-5">
                  <div className="glass-dark rounded-[20px] p-5">
                    <div className="flex items-baseline justify-between">
                      <p className="font-serif text-[26px] leading-none">{card.label ?? "Unavailable"}</p>
                      {f && <span className="font-mono text-[11px] text-cream/50">{f.symbol}</span>}
                    </div>
                    <dl className="mt-4 space-y-1.5">
                      {card.rows.map(([l, v]) => (
                        <div key={l} className="flex justify-between text-[12.5px]"><dt className="text-cream/55">{l}</dt><dd className="font-mono tabular">{v}</dd></div>
                      ))}
                    </dl>
                  </div>
                  <p className="mt-4 text-[13px] text-cream/70 leading-relaxed">{card.caption}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-16 grid gap-px bg-white/10 rounded-3xl overflow-hidden sm:grid-cols-3">
          {facts.map(([n, l]) => (
            <div key={l} className="bg-deep/80 p-8 text-center">
              <p className="font-serif text-[48px] leading-none text-gold-2">{n}</p>
              <p className="mt-2 text-[13px] text-cream/60">{l}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
