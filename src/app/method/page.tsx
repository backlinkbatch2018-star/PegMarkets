import type { Metadata } from "next";
import Image from "next/image";
import { Shell } from "@/components/layout/Shell";
import { Container } from "@/components/ui/Section";
import { SCORE_WEIGHTS } from "@/lib/quant/score";

export const metadata: Metadata = { title: "Method", description: "How PEG Markets computes PEG Score, trend, momentum, relative strength, volume, volatility, market regime and the AI read." };

type Kind = "CALCULATED" | "CLASSIFIED" | "AI INTERPRETED";
const kindCls: Record<Kind, string> = { CALCULATED: "bg-sage-2 text-forest", CLASSIFIED: "bg-gold-2/60 text-[#7a5f2c]", "AI INTERPRETED": "bg-surface-3 text-ink-2" };
const Tag = ({ k }: { k: Kind }) => <span className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] ${kindCls[k]}`}>{k}</span>;

const sections: { title: string; kind: Kind; body: string; items?: [string, Kind][] }[] = [
  { title: "Trend structure", kind: "CALCULATED", body: "Where price sits relative to its 20, 50 and 200-day simple moving averages, and whether those averages are stacked (20 above 50 above 200). Distance from each average is expressed in percent.", items: [["SMA 20 / 50 / 200", "CALCULATED"], ["Distance from each average", "CALCULATED"], ["Trend persistence (share of last 40 sessions above the 20D)", "CALCULATED"], ["Trend label: Strong · Constructive · Neutral · Weakening · Broken", "CLASSIFIED"]] },
  { title: "Momentum", kind: "CALCULATED", body: "Rate of change over 5, 20 and 60 sessions, plus acceleration (the change in 5-day momentum versus five sessions earlier) and RSI 14 as an overextension check.", items: [["5 / 20 / 60-day rate of change", "CALCULATED"], ["Momentum acceleration", "CALCULATED"], ["RSI 14 (Wilder)", "CALCULATED"], ["Momentum label: Accelerating · Positive · Flat · Fading · Negative", "CLASSIFIED"]] },
  { title: "Relative strength", kind: "CALCULATED", body: "The symbol's rate of change minus SPY's over the same 20 and 60-session windows, in percentage points. QQQ is computed as a secondary reference. Windows are aligned by session date.", items: [["RS vs SPY 20D / 60D", "CALCULATED"], ["RS vs QQQ 20D / 60D", "CALCULATED"], ["RS label: Leading · Outperforming · In line · Lagging · Weak", "CLASSIFIED"]] },
  { title: "Volume", kind: "CALCULATED", body: "Relative volume is the latest session's volume divided by the trailing 20-session average (excluding the latest session). Heavy volume on an up day is treated as confirmation; heavy volume on a down day is not.", items: [["20-day average volume", "CALCULATED"], ["Relative volume", "CALCULATED"], ["Volume label: Confirming · Normal · Light · Heavy", "CLASSIFIED"]] },
  { title: "Volatility and risk", kind: "CALCULATED", body: "Wilder ATR 14 expressed as a percentage of price, annualized 20-day close-to-close volatility, maximum 60-day drawdown and distance from 52-week extremes. Risk combines ATR, extension from the 20D, drawdown and RSI extremes into a four-step label.", items: [["ATR 14 and ATR %", "CALCULATED"], ["20-day realized volatility", "CALCULATED"], ["Maximum 60-day drawdown", "CALCULATED"], ["Volatility label: Compressed · Orderly · Expanding · Disorderly", "CLASSIFIED"], ["Risk label: Low · Moderate · Elevated · High", "CLASSIFIED"]] },
  { title: "Market regime", kind: "CLASSIFIED", body: "SPY, QQQ and IWM are each scored on position versus their 20/50/200-day averages, 5 and 20-day momentum and realized volatility. The weighted blend (SPY 45%, QQQ 35%, IWM 20%) is adjusted for agreement between indices and elevated volatility, then mapped to Risk On, Constructive, Mixed or Defensive.", items: [["Index structure, momentum, volatility", "CALCULATED"], ["Regime label and reasons", "CLASSIFIED"]] },
];

export default function MethodPage() {
  return (
    <Shell>
      <Container className="pt-12 sm:pt-20">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] items-end">
          <div>
            <span className="eyebrow-pill">Method</span>
            <h1 className="display mt-6 text-[48px] sm:text-[72px]">How PEG<br /><em>reads the terrain.</em></h1>
            <p className="mt-6 max-w-lg text-[16px] leading-relaxed text-muted">Every value in a PEG brief is one of three things: calculated from retrieved market data, classified by a deterministic rule, or interpreted in language by AI from those values. Nothing is forecast.</p>
            <div className="mt-6 flex flex-wrap gap-2"><Tag k="CALCULATED" /><Tag k="CLASSIFIED" /><Tag k="AI INTERPRETED" /></div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px]"><Image src="/art/topographic-field.webp" alt="" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" priority /></div>
        </div>
      </Container>

      <Container className="mt-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <span className="eyebrow">PEG Score</span>
            <h2 className="display mt-3 text-[40px]">Deterministic weighted classification</h2>
            <p className="mt-4 text-[14.5px] leading-relaxed text-muted">Each family produces a 0–100 sub-score from its calculated values. The PEG Score is the weighted sum. It summarizes alignment between observable conditions and is never a probability that a stock will rise.</p>
            <div className="mt-4"><Tag k="CLASSIFIED" /></div>
          </div>
          <ul className="divide-y divide-line border-y hairline">
            {[["trend", "Trend Structure"], ["momentum", "Momentum"], ["relativeStrength", "Relative Strength"], ["volume", "Volume Confirmation"], ["volatility", "Volatility Quality"], ["regime", "Market Regime"]].map(([k, l]) => (
              <li key={k} className="grid grid-cols-[1fr_auto] items-center py-4">
                <span className="text-[15px]">{l}</span>
                <span className="flex items-center gap-3"><span className="h-1.5 w-32 rounded-full bg-surface-3 overflow-hidden"><span className="block h-full bg-moss" style={{ width: `${SCORE_WEIGHTS[k as keyof typeof SCORE_WEIGHTS] * 100 * 3}%` }} /></span><span className="font-mono tabular text-[14px] w-10 text-right">{Math.round(SCORE_WEIGHTS[k as keyof typeof SCORE_WEIGHTS] * 100)}%</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-line/60 sm:grid-cols-6">
          {[["85–100", "Exceptional"], ["70–84", "Strong"], ["55–69", "Constructive"], ["40–54", "Mixed"], ["25–39", "Weakening"], ["0–24", "Defensive"]].map(([r, l]) => (
            <div key={l} className="bg-cream p-4"><p className="font-mono tabular text-[12px] text-muted">{r}</p><p className="mt-1 text-[13.5px] font-medium uppercase tracking-[0.08em]">{l}</p></div>
          ))}
        </div>
      </Container>

      <Container className="mt-24">
        <div className="space-y-16">
          {sections.map((s) => (
            <div key={s.title} className="grid gap-6 lg:grid-cols-[1fr_1.4fr] border-t hairline pt-10">
              <div><h2 className="display text-[34px]">{s.title}</h2><div className="mt-3"><Tag k={s.kind} /></div></div>
              <div>
                <p className="text-[15px] leading-relaxed text-ink-2">{s.body}</p>
                {s.items && <ul className="mt-5 divide-y divide-line">{s.items.map(([l, k]) => <li key={l} className="flex items-center justify-between gap-4 py-2.5 text-[13.5px]"><span>{l}</span><Tag k={k} /></li>)}</ul>}
              </div>
            </div>
          ))}
          <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] border-t hairline pt-10">
            <div><h2 className="display text-[34px]">Market Terrain</h2><div className="mt-3"><Tag k="CLASSIFIED" /></div></div>
            <p className="text-[15px] leading-relaxed text-ink-2">The Market Terrain visualization maps calculated dimensions onto a stylized landscape: trend sub-score controls elevation, 20-day momentum controls slope, ATR controls roughness, relative strength controls peak prominence and the risk label places markers. The same inputs always draw the same terrain. It is a representation of the numbers above it, not a model of the future.</p>
          </div>
          <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] border-t hairline pt-10">
            <div><h2 className="display text-[34px]">The Read</h2><div className="mt-3"><Tag k="AI INTERPRETED" /></div></div>
            <div className="text-[15px] leading-relaxed text-ink-2 space-y-3">
              <p>The Read, Scenario Map and supports/risks are written by a language model that receives only the calculated values, classifications, PEG Score and market regime. It does not see news, earnings, fundamentals or price history, and it is instructed to distinguish observation from inference, to use calibrated language, and never to give directives.</p>
              <p>If the model is unavailable, a deterministic text is generated from the same values so the brief always renders. Either way, every statement can be checked against the Signal Matrix and the Under the Surface panel.</p>
            </div>
          </div>
          <div id="market-data" className="grid gap-6 lg:grid-cols-[1fr_1.4fr] border-t hairline pt-10">
            <div><h2 className="display text-[34px]">Market data</h2><div className="mt-3"><Tag k="CALCULATED" /></div></div>
            <div className="text-[15px] leading-relaxed text-ink-2 space-y-3">
              <p>Quotes and daily history are retrieved server-side from a public market-data source that does not guarantee real-time delivery; every brief shows its data timestamp and notes that data may be delayed. Indicators are computed only from retrieved prices and volume — when history is insufficient a value is shown as Unavailable rather than estimated.</p>
              <p>PEG Markets is research and education only. Nothing here is investment advice.</p>
            </div>
          </div>
        </div>
      </Container>
    </Shell>
  );
}
