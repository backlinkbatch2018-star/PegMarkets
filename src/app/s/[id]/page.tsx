import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shell } from "@/components/layout/Shell";
import { Container } from "@/components/ui/Section";
import { getShare } from "@/lib/share/store";
import { SignalMatrix } from "@/components/analysis/SignalMatrix";
import { MarketTimestamp } from "@/components/analysis/MarketTimestamp";
import { SupportsRisks } from "@/components/analysis/SupportsRisks";
import { fmtPct, fmtPrice } from "@/lib/quant/format";
import { labelTone, toneText, ToneDot } from "@/components/ui/Tone";
import { Disclaimer } from "@/components/layout/Disclaimer";
import { site } from "@/config/site";
import { ogUrl } from "@/lib/og/client";
import { fmtDate as fmtD } from "@/lib/quant/format";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const s = await getShare(id);
  if (!s) return { title: "Shared analysis" };
  const title = `${s.symbol} · PEG Score ${s.score.total} ${s.score.band}`;
  const image = ogUrl({ kind: "share", width: 1200, height: 630, data: { symbol: s.symbol, name: s.name, score: s.score.total, band: s.score.band, regime: s.regime?.label ?? null, trend: s.classifications.trend, momentum: s.classifications.momentum, rs: s.classifications.relativeStrength, risk: s.classifications.risk, asOf: fmtD(s.asOf) } });
  return {
    title,
    description: s.summary,
    alternates: { canonical: `${site.url}/s/${id}` },
    openGraph: { title: `${title} | PEG Markets`, description: s.summary, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: `${title} | PEG Markets`, description: s.summary, images: [image] },
  };
}

export default async function SharePage({ params }: Props) {
  const { id } = await params;
  const s = await getShare(id);
  if (!s) notFound();
  const dims = [["Trend", s.classifications.trend], ["Momentum", s.classifications.momentum], ["Relative Strength", s.classifications.relativeStrength], ["Risk", s.classifications.risk]] as const;
  return (
    <Shell>
      <Container className="pt-10 sm:pt-16">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] text-muted">
          <span className="eyebrow-pill">Shared PEG brief</span>
          <MarketTimestamp asOf={s.asOf} delayed={s.delayed} />
        </div>
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-sans text-[44px] sm:text-[56px] font-semibold tracking-[-0.03em] leading-none">{s.symbol}</h1>
            <p className="display mt-2 text-[24px] sm:text-[30px] text-ink-2">{s.name}</p>
          </div>
          <div className="md:text-right">
            <span className="font-mono tabular text-[34px] leading-none">{fmtPrice(s.price)}</span>
            <span className={`ml-3 font-mono tabular ${s.changePercent >= 0 ? "text-forest" : "text-coral"}`}>{fmtPct(s.changePercent)}</span>
            <p className="mt-1 text-[11.5px] text-muted-2">at time of analysis</p>
          </div>
        </div>
        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1fr] items-start">
          <div>
            <span className="eyebrow">PEG Score</span>
            <p className="font-serif tabular leading-[0.85] tracking-[-0.04em] text-[120px] sm:text-[160px]">{s.score.total}</p>
            <p className="mt-3 text-[13px] font-medium tracking-[0.18em] text-forest">{s.score.band}</p>
          </div>
          <div className="rounded-[28px] bg-surface p-8">
            <span className="eyebrow">Market Regime</span>
            <p className="display mt-2 text-[44px] leading-none">{s.regime?.label ?? "Unavailable"}</p>
            <p className="mt-6 font-serif text-[20px] leading-[1.4]">{s.summary}</p>
          </div>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-y-6 md:grid-cols-4 border-t hairline pt-8">
          {dims.map(([l, v]) => { const t = labelTone(v); return <div key={l}><p className="eyebrow">{l}</p><p className={`display mt-2 text-[32px] inline-flex items-center gap-3 ${toneText[t]}`}><ToneDot tone={t} className="h-2 w-2" />{v}</p></div>; })}
        </div>
      </Container>
      <Container className="mt-20 grid gap-14 lg:grid-cols-[1fr_1.2fr]">
        <div><span className="eyebrow-pill">Key signals</span><div className="mt-6"><SignalMatrix rows={s.signals} compact /></div></div>
        <SupportsRisks supports={s.supports} risks={s.risks} />
      </Container>
      <Container className="mt-20">
        <div className="rounded-[28px] bg-deep text-cream p-10 text-center">
          <p className="display text-[36px] sm:text-[44px]">Run your own read.<br /><em className="text-gold-2">Free account, three reads a day.</em></p>
          <Link href={`/analyze/${s.symbol}`} className="btn btn-light mt-6">Analyze {s.symbol} now</Link>
        </div>
        <div className="mt-8"><Disclaimer /></div>
      </Container>
    </Shell>
  );
}
