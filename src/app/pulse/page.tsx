import type { Metadata } from "next";
import Image from "next/image";
import { Shell } from "@/components/layout/Shell";
import { Container } from "@/components/ui/Section";
import { MarketRegimeDisplay } from "@/components/analysis/MarketRegime";
import { LeadersTable } from "@/components/pulse/LeadersTable";
import { getMarketRegime } from "@/lib/analysis/service";
import { getTrackedLeaders } from "@/lib/analysis/pulse";
import { generateMarketSummary } from "@/lib/ai/read";
import { cached } from "@/lib/market-data/cache";
import { fmtPct, fmtDate } from "@/lib/quant/format";
import { TRACKED_UNIVERSE } from "@/config/universe";
import { Disclaimer } from "@/components/layout/Disclaimer";

/** Market data + AI can exceed the default serverless timeout. */
export const maxDuration = 60;

export const metadata: Metadata = { title: "Market Pulse", description: "Today's market terrain: PEG market regime across SPY, QQQ and IWM, plus PEG Scores for the tracked universe." };
export const revalidate = 600;

export default async function PulsePage() {
  const regime = await getMarketRegime();
  const [summary, leaders] = await Promise.all([
    regime ? cached(`pulse:ai:${regime.label}:${regime.score}:${regime.asOf}`, 30 * 60 * 1000, () => generateMarketSummary(regime)) : Promise.resolve(null),
    getTrackedLeaders(),
  ]);
  return (
    <Shell>
      <section className="relative overflow-hidden">
        <Container className="pt-10 sm:pt-16">
          <span className="eyebrow-pill">Market Pulse</span>
          <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1fr] items-end">
            <h1 className="display text-[52px] sm:text-[72px] lg:text-[84px]">Today&apos;s <em>terrain.</em></h1>
            {regime && <p className="text-[13px] text-muted lg:text-right font-mono tabular">Benchmarks through {fmtDate(regime.asOf)} session · data may be delayed</p>}
          </div>
        </Container>
        <Container className="mt-12">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div className="relative overflow-hidden rounded-[28px] bg-surface p-8 sm:p-10 min-h-[420px]">
              <Image src="/art/regime-landscape.webp" alt="" fill sizes="(max-width:1024px) 100vw, 60vw" className="object-cover opacity-[0.3] mix-blend-multiply" priority />
              <div className="relative"><MarketRegimeDisplay regime={regime} /></div>
            </div>
            <div className="grid gap-6">
              <div className="rounded-[28px] bg-cream border hairline p-8">
                <p className="eyebrow">Indices</p>
                <div className="mt-4 divide-y divide-line">
                  {(regime?.indices ?? []).map((ix) => (
                    <div key={ix.symbol} className="grid grid-cols-[60px_1fr_1fr_1fr] items-center py-3 text-[13px]">
                      <span className="font-mono font-medium">{ix.symbol}</span>
                      <span className={`font-mono tabular ${(ix.dailyChangePct ?? 0) >= 0 ? "text-forest" : "text-coral"}`}>{fmtPct(ix.dailyChangePct)} <span className="text-muted-2">day</span></span>
                      <span className={`font-mono tabular ${(ix.roc20 ?? 0) >= 0 ? "text-forest" : "text-coral"}`}>{fmtPct(ix.roc20)} <span className="text-muted-2">20D</span></span>
                      <span className="text-muted text-right">{[ix.aboveSma20 && "20", ix.aboveSma50 && "50", ix.aboveSma200 && "200"].filter(Boolean).join("·") || "—"} <span className="text-muted-2">above</span></span>
                    </div>
                  ))}
                  {!regime && <p className="py-3 text-[13px] text-muted-2">Unavailable</p>}
                </div>
              </div>
              <div className="rounded-[28px] bg-cream border hairline p-8">
                <p className="eyebrow">{summary ? "The market read" : "Market read"}</p>
                {summary ? (
                  <>
                    <p className="mt-3 font-serif text-[20px] leading-[1.4] text-ink">{summary.summary}</p>
                    <ul className="mt-4 space-y-1.5 text-[13px] text-ink-2">{summary.whatMatters.map((w) => <li key={w} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-moss" />{w}</li>)}</ul>
                    <p className="mt-3 text-[11px] text-muted-2">AI interpretation of the index measurements · not advice</p>
                  </>
                ) : (
                  <p className="mt-3 text-[14px] text-muted">{regime ? regime.reasons.join(" ") : "Broad-market data is unavailable right now."}</p>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow-pill">Tracked Leaders</span>
            <h2 className="display mt-5 text-[40px] sm:text-[52px]">Strongest terrain<br /><em>in the tracked universe.</em></h2>
          </div>
          <p className="max-w-xs text-[12.5px] text-muted">PEG tracked universe · {TRACKED_UNIVERSE.length} liquid US symbols ranked by PEG Score. PEG does not scan every listed stock.</p>
        </div>
        <div className="mt-10"><LeadersTable rows={leaders.rows} /></div>
        {leaders.failed.length > 0 && <p className="mt-3 text-[12px] text-muted-2">Unavailable right now: {leaders.failed.join(", ")}</p>}
        <div className="mt-12"><Disclaimer /></div>
      </Container>
    </Shell>
  );
}
