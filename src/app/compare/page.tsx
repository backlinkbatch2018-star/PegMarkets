import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/layout/Shell";
import { Container } from "@/components/ui/Section";
import { CompareForm } from "@/components/compare/CompareForm";
import { CompareMatrix } from "@/components/compare/CompareMatrix";
import { TerrainProfiles } from "@/components/compare/TerrainProfiles";
import { normalizeSymbol } from "@/lib/market-data/symbols";
import { computeQuant, type QuantResult } from "@/lib/analysis/service";
import { getSubject } from "@/lib/usage/subject";
import { limits } from "@/config/site";
import { Disclaimer } from "@/components/layout/Disclaimer";
import { redirect } from "next/navigation";

/** Market data + AI can exceed the default serverless timeout. */
export const maxDuration = 60;

export const metadata: Metadata = { title: "Compare", description: "Compare PEG Score, momentum, relative strength, volatility and distance from highs across tickers." };
export const dynamic = "force-dynamic";

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  const subject = await getSubject();
  const max = subject.plan === "free" ? limits.anonymousCompare : limits.proCompare;
  const requested = (s ?? "").split(",").map((x) => normalizeSymbol(x)).filter((x): x is string => !!x);
  const unique = [...new Set(requested)];
  if (unique.length >= 2 && !subject.signedIn) redirect(`/sign-in?redirect_url=${encodeURIComponent(`/compare?s=${unique.join(",")}`)}`);
  const truncated = unique.length > max;
  const symbols = unique.slice(0, max);

  const results = await Promise.all(symbols.map(async (sym) => { try { return await computeQuant(sym, "swing"); } catch { return null; } }));
  const items = results.filter((r): r is QuantResult => r !== null);
  const failed = symbols.filter((_, i) => results[i] === null);

  return (
    <Shell>
      <Container className="pt-10 sm:pt-16">
        <span className="eyebrow-pill">Compare</span>
        <h1 className="display mt-6 text-[48px] sm:text-[68px]">Two setups,<br /><em>side by side.</em></h1>
        <p className="mt-5 max-w-md text-[15px] text-muted">Line up PEG Score, momentum, relative strength, volatility and distance from highs. {subject.plan === "free" ? `Free compares ${limits.anonymousCompare} symbols; Pro compares ${limits.proCompare}.` : `Your plan compares up to ${max} symbols.`}</p>
        <div className="mt-8"><CompareForm initial={symbols} max={max} /></div>
        {truncated && <p className="mt-3 text-[13px] text-muted">Showing the first {max} symbols. <Link href="/pricing" className="text-forest underline underline-offset-2">Upgrade to Pro</Link> to compare up to {limits.proCompare}.</p>}
        {failed.length > 0 && <p className="mt-3 text-[13px] text-coral">Could not load: {failed.join(", ")}</p>}
      </Container>
      {items.length >= 2 ? (
        <>
          <Container className="mt-16"><TerrainProfiles items={items} /></Container>
          <Container className="mt-14"><CompareMatrix items={items} /></Container>
          <Container className="mt-10"><Disclaimer /></Container>
        </>
      ) : (
        <Container className="mt-16">
          <div className="rounded-[28px] bg-surface p-10 text-center">
            <p className="font-serif text-[28px]">Enter two tickers to compare their terrain.</p>
            <p className="mt-2 text-[13px] text-muted">Try <Link className="font-mono underline underline-offset-2" href="/compare?s=NVDA,AMD">NVDA vs AMD</Link> or <Link className="font-mono underline underline-offset-2" href="/compare?s=META,AAPL">META vs AAPL</Link>.</p>
          </div>
        </Container>
      )}
    </Shell>
  );
}
