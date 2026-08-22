import Link from "next/link";
import Image from "next/image";
import type { Analysis, AnalysisUsage } from "@/lib/analysis/types";
import { Container } from "@/components/ui/Section";
import { StockHeader } from "./StockHeader";
import { PEGScoreDisplay } from "./PEGScore";
import { MarketRegimeDisplay } from "./MarketRegime";
import { MarketTerrain, terrainParams } from "./MarketTerrain";
import { PriceChart } from "@/components/charts/PriceChart";
import { AIRead } from "./AIRead";
import { SignalMatrix } from "./SignalMatrix";
import { ScenarioMap } from "./ScenarioMap";
import { SupportsRisks } from "./SupportsRisks";
import { UnderTheSurface } from "./UnderTheSurface";
import { ShareAnalysis } from "./ShareAnalysis";
import { UsageMeter } from "./UsageMeter";
import { WatchlistButton } from "@/components/account/WatchlistButton";
import { labelTone, toneText, ToneDot } from "@/components/ui/Tone";
import { Disclaimer } from "@/components/layout/Disclaimer";

const HORIZONS = [["momentum", "Momentum"], ["swing", "Swing"], ["position", "Position"]] as const;

export function AnalysisView({ a, usage, signedIn, inWatchlist }: { a: Analysis; usage: AnalysisUsage | null; signedIn: boolean; inWatchlist: boolean | null }) {
  const c = a.classifications;
  const dims = [["Trend", c.trend], ["Momentum", c.momentum], ["Relative Strength", c.relativeStrength], ["Risk", c.risk]] as const;
  const terrain = terrainParams(a.indicators, c, a.score);
  return (
    <article>
      {/* Header */}
      <Container className="pt-8 sm:pt-12">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] text-muted">
          <div className="flex items-center gap-3">
            <Link href="/" className="hover:text-ink">Analyze</Link><span className="text-muted-2">/</span><span className="text-ink">{a.symbol}</span>
            <span className="ml-2 flex rounded-full bg-surface p-0.5">
              {HORIZONS.map(([k, l]) => (
                <Link key={k} href={`/analyze/${a.symbol}?h=${k}`} className={`h-7 rounded-full px-3 inline-flex items-center text-[12px] font-medium ${a.horizon === k ? "bg-cream text-ink shadow-soft" : "text-muted hover:text-ink"}`}>{l}</Link>
              ))}
            </span>
          </div>
          {usage && <UsageMeter usage={usage} signedIn={signedIn} />}
        </div>
        <div className="mt-8"><StockHeader quote={a.quote} delayed={a.provider.delayed} /></div>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <ShareAnalysis analysisKey={a.id} symbol={a.symbol} horizon={a.horizon} />
          <WatchlistButton symbol={a.symbol} signedIn={signedIn} initial={inWatchlist} />
        </div>
      </Container>

      {/* Score + regime composition */}
      <Container className="mt-14 sm:mt-20">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20 items-start">
          <div className="relative">
            <PEGScoreDisplay score={a.score} showBreakdown />
          </div>
          <div className="relative overflow-hidden rounded-[28px] bg-surface p-8 sm:p-10 min-h-[360px]">
            <Image src="/art/regime-landscape.webp" alt="" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover opacity-[0.28] mix-blend-multiply" priority={false} />
            <div className="relative"><MarketRegimeDisplay regime={a.regime} /></div>
          </div>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-y-8 md:grid-cols-4 border-t hairline pt-10">
          {dims.map(([l, v]) => {
            const tone = labelTone(v);
            return (
              <div key={l}>
                <p className="eyebrow">{l}</p>
                <p className={`display mt-2 text-[34px] sm:text-[40px] inline-flex items-center gap-3 ${toneText[tone]}`}><ToneDot tone={tone} className="h-2 w-2" />{v}</p>
              </div>
            );
          })}
        </div>
      </Container>

      {/* Terrain */}
      <section className="mt-24 sm:mt-32 bg-deep text-cream py-20 sm:py-28 relative grain">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_2fr] items-end relative z-10">
            <div>
              <span className="eyebrow-pill !bg-white/5 !border-white/10 !text-cream/70">Market Terrain</span>
              <h2 className="display mt-6 text-[40px] sm:text-[52px]">The shape of<br /><em>current conditions.</em></h2>
              <p className="mt-5 text-[14px] leading-relaxed text-cream/60 max-w-sm">A topographic rendering of {a.symbol}&apos;s calculated dimensions. Elevation follows trend, slope follows momentum, roughness follows volatility and the peak follows relative strength. A representation, not a forecast.</p>
            </div>
            <MarketTerrain params={terrain} symbol={a.symbol} dark frameClassName="rounded-3xl overflow-hidden border border-white/10" />
          </div>
        </Container>
      </section>

      {/* Chart */}
      <Container className="mt-24 sm:mt-32">
        <div className="grid gap-10 lg:grid-cols-[1fr_2.2fr]">
          <div>
            <span className="eyebrow-pill">Price structure</span>
            <h2 className="display mt-6 text-[40px] sm:text-[48px]">Where price sits<br /><em>against its averages.</em></h2>
          </div>
          <PriceChart bars={a.bars} symbol={a.symbol} />
        </div>
      </Container>

      {/* Read */}
      <Container className="mt-24 sm:mt-32"><AIRead read={a.read} source={a.readSource} symbol={a.symbol} /></Container>

      {/* Signal matrix */}
      <Container className="mt-24 sm:mt-32">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <span className="eyebrow-pill">Signal Matrix</span>
            <h2 className="display mt-6 text-[40px] sm:text-[48px]">Every signal,<br /><em>with its value.</em></h2>
            <p className="mt-5 text-[13px] text-muted max-w-xs">Calculated rows are computed from retrieved prices. Classified rows are deterministic labels applied to those values.</p>
          </div>
          <SignalMatrix rows={a.signals} />
        </div>
      </Container>

      {/* Scenario map */}
      <Container className="mt-24 sm:mt-32">
        <div className="mx-auto max-w-[720px] text-center">
          <span className="eyebrow-pill">Scenario Map</span>
          <h2 className="display mt-6 text-[40px] sm:text-[52px]">What each path<br /><em>would look like.</em></h2>
          <p className="mt-5 text-[15px] text-muted">Not predictions. The observable evidence that would characterize each scenario for {a.symbol}.</p>
        </div>
        <div className="mt-12"><ScenarioMap read={a.read} /></div>
      </Container>

      {/* Supports / risks */}
      <Container className="mt-24 sm:mt-32"><SupportsRisks supports={a.read.supports} risks={a.read.risks} /></Container>

      {/* Raw */}
      <Container className="mt-24 sm:mt-32">
        <UnderTheSurface i={a.indicators} score={a.score} c={c} readSource={a.readSource} />
        <div className="mt-10"><Disclaimer /></div>
      </Container>
    </article>
  );
}
