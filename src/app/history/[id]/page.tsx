import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { Shell } from "@/components/layout/Shell";
import { Container } from "@/components/ui/Section";
import { getHistoryItem } from "@/lib/account/service";
import { StockHeader } from "@/components/analysis/StockHeader";
import { PEGScoreDisplay } from "@/components/analysis/PEGScore";
import { MarketRegimeDisplay } from "@/components/analysis/MarketRegime";
import { MarketTerrain, terrainParams } from "@/components/analysis/MarketTerrain";
import { AIRead } from "@/components/analysis/AIRead";
import { SignalMatrix } from "@/components/analysis/SignalMatrix";
import { ScenarioMap } from "@/components/analysis/ScenarioMap";
import { SupportsRisks } from "@/components/analysis/SupportsRisks";
import { UnderTheSurface } from "@/components/analysis/UnderTheSurface";
import { fmtTimestamp } from "@/lib/quant/format";

export const metadata: Metadata = { title: "Saved analysis" };
export const dynamic = "force-dynamic";

export default async function HistoryItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in?redirect_url=/history");
  const { id } = await params;
  const a = await getHistoryItem(userId, id);
  if (!a) notFound();
  const terrain = terrainParams(a.indicators, a.classifications, a.score);
  return (
    <Shell>
      <Container className="pt-8 sm:pt-12">
        <div className="flex items-center gap-3 text-[12px] text-muted"><span className="eyebrow-pill">Snapshot</span><span>Saved {fmtTimestamp(a.generatedAt)} · {a.horizon} horizon</span></div>
        <div className="mt-8"><StockHeader quote={a.quote} delayed={a.provider.delayed} /></div>
      </Container>
      <Container className="mt-14 grid gap-12 lg:grid-cols-2 items-start">
        <PEGScoreDisplay score={a.score} showBreakdown />
        <div className="rounded-[28px] bg-surface p-8"><MarketRegimeDisplay regime={a.regime} /></div>
      </Container>
      <Container className="mt-20"><MarketTerrain params={terrain} symbol={a.symbol} animate={false} frameClassName="rounded-3xl overflow-hidden border hairline" /></Container>
      <Container className="mt-20"><AIRead read={a.read} source={a.readSource} symbol={a.symbol} /></Container>
      <Container className="mt-20"><SignalMatrix rows={a.signals} /></Container>
      <Container className="mt-20"><ScenarioMap read={a.read} /></Container>
      <Container className="mt-20"><SupportsRisks supports={a.read.supports} risks={a.read.risks} /></Container>
      <Container className="mt-20"><UnderTheSurface i={a.indicators} score={a.score} c={a.classifications} readSource={a.readSource} /></Container>
    </Shell>
  );
}
