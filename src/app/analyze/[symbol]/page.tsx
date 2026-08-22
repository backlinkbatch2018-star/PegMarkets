import type { Metadata } from "next";
import { Shell } from "@/components/layout/Shell";
import { AnalysisView } from "@/components/analysis/AnalysisView";
import { AnalysisState, type StateKind } from "@/components/analysis/AnalysisState";
import { normalizeSymbol } from "@/lib/market-data/symbols";
import { MarketDataError } from "@/lib/market-data/types";
import { analyzeSymbol } from "@/lib/analysis/service";
import { getSubject } from "@/lib/usage/subject";
import { consumeUsage } from "@/lib/usage/limiter";
import { saveAnalysis, isInWatchlist } from "@/lib/account/service";
import type { Horizon } from "@/lib/quant/types";
import { site } from "@/config/site";
import { redirect } from "next/navigation";

/** Market data + AI can exceed the default serverless timeout. */
export const maxDuration = 60;

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ symbol: string }>; searchParams: Promise<{ h?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { symbol: raw } = await params;
  const symbol = normalizeSymbol(decodeURIComponent(raw)) ?? raw.toUpperCase().slice(0, 8);
  return {
    title: `${symbol} Market Analysis`,
    description: `PEG Score, market regime, trend, momentum, relative strength and risk read for ${symbol}.`,
    alternates: { canonical: `${site.url}/analyze/${symbol}` },
    openGraph: { title: `${symbol} Market Analysis | PEG Markets`, description: `PEG Score, market regime, trend, momentum, relative strength and risk read for ${symbol}.`, images: [{ url: `/analyze/${symbol}/og`, width: 1200, height: 630 }] },
    robots: { index: false, follow: true },
  };
}

function horizonFrom(h?: string): Horizon {
  return h === "momentum" || h === "position" ? h : "swing";
}

export default async function AnalyzePage({ params, searchParams }: Props) {
  const [{ symbol: raw }, sp] = await Promise.all([params, searchParams]);
  const horizon = horizonFrom(sp.h);
  const symbol = normalizeSymbol(decodeURIComponent(raw));
  if (!symbol) return <Shell><AnalysisState kind="invalid" symbol={raw.slice(0, 12)} /></Shell>;

  const subject = await getSubject();
  if (!subject.signedIn) redirect(`/sign-in?redirect_url=${encodeURIComponent(`/analyze/${symbol}?h=${horizon}`)}`);
  const { allowed, usage } = await consumeUsage(subject.key, subject.plan, symbol);
  if (!allowed) return <Shell><AnalysisState kind="limit" resetsAt={usage.resetsAt} /></Shell>;

  const result = await runAnalysis(symbol, horizon, subject.userId);
  if (!result.ok) return <Shell><AnalysisState kind={result.kind} symbol={symbol} /></Shell>;
  return (
    <Shell>
      <AnalysisView a={result.analysis} usage={usage} signedIn={subject.signedIn} inWatchlist={result.inWatchlist} />
    </Shell>
  );
}

type RunResult = { ok: true; analysis: Awaited<ReturnType<typeof analyzeSymbol>>; inWatchlist: boolean | null } | { ok: false; kind: StateKind };

async function runAnalysis(symbol: string, horizon: Horizon, userId: string | null): Promise<RunResult> {
  try {
    const analysis = await analyzeSymbol(symbol, horizon, { ai: true });
    const [inWatchlist] = await Promise.all([
      userId ? isInWatchlist(userId, symbol) : Promise.resolve(null),
      userId ? saveAnalysis(userId, analysis) : Promise.resolve(),
    ]);
    return { ok: true, analysis, inWatchlist };
  } catch (err) {
    let kind: StateKind = "provider";
    if (err instanceof MarketDataError) {
      kind = err.code === "NOT_FOUND" ? "not_found" : err.code === "UNSUPPORTED_TYPE" ? "unsupported" : err.code === "INSUFFICIENT_HISTORY" ? "insufficient" : err.code === "INVALID_SYMBOL" ? "invalid" : "provider";
    } else {
      console.error("[analyze] unexpected:", err instanceof Error ? err.message : err);
    }
    return { ok: false, kind };
  }
}
