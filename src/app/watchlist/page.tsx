import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Shell } from "@/components/layout/Shell";
import { Container } from "@/components/ui/Section";
import { AccountHeader, DatabaseNotice, EmptyState } from "@/components/account/Gate";
import { listWatchlist } from "@/lib/account/service";
import { computeQuant, type QuantResult } from "@/lib/analysis/service";
import { fmtPct, fmtPrice, fmtDate } from "@/lib/quant/format";
import { labelTone, toneText, ToneDot } from "@/components/ui/Tone";
import { WatchlistButton } from "@/components/account/WatchlistButton";

/** Market data + AI can exceed the default serverless timeout. */
export const maxDuration = 60;

export const metadata: Metadata = { title: "Watchlist" };
export const dynamic = "force-dynamic";

export default async function WatchlistPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in?redirect_url=/watchlist");
  const symbols = await listWatchlist(userId);
  const items = symbols ? await Promise.all(symbols.map(async (s) => { try { return await computeQuant(s, "swing"); } catch { return null; } })) : null;
  return (
    <Shell>
      <AccountHeader eyebrow="Watchlist" title={<>Symbols you&apos;re<br /><em>keeping an eye on.</em></>} lede="Current PEG Score, trend and momentum for every symbol, refreshed each time you open this page." />
      <Container className="mt-12">
        {symbols === null ? <DatabaseNotice /> : symbols.length === 0 ? (
          <EmptyState title="Nothing watched yet." body="Open any analysis and press Watch to add it here." cta="Analyze a ticker" href="/#analyze" />
        ) : (
          <div className="overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[720px] text-[13.5px]">
              <thead><tr className="text-left text-[10.5px] uppercase tracking-[0.14em] text-muted-2 border-b hairline">
                <th className="py-3 pr-4 font-medium">Ticker</th><th className="py-3 pr-4 font-medium">Company</th><th className="py-3 pr-4 font-medium text-right">Price</th><th className="py-3 pr-4 font-medium text-right">Day</th><th className="py-3 pr-4 font-medium text-right">PEG Score</th><th className="py-3 pr-4 font-medium">Trend</th><th className="py-3 pr-4 font-medium">Momentum</th><th className="py-3 pr-4 font-medium">Last data</th><th className="py-3 font-medium"></th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {symbols.map((s, i) => {
                  const q = items?.[i] as QuantResult | null;
                  return (
                    <tr key={s}>
                      <td className="py-3.5 pr-4"><Link href={`/analyze/${s}`} className="font-mono font-medium hover:underline underline-offset-4">{s}</Link></td>
                      <td className="py-3.5 pr-4 text-muted">{q?.name ?? "Unavailable"}</td>
                      <td className="py-3.5 pr-4 text-right font-mono tabular">{q ? fmtPrice(q.quote.price) : "Unavailable"}</td>
                      <td className={`py-3.5 pr-4 text-right font-mono tabular ${q && q.quote.changePercent >= 0 ? "text-forest" : "text-coral"}`}>{q ? fmtPct(q.quote.changePercent) : "—"}</td>
                      <td className="py-3.5 pr-4 text-right font-serif text-[20px]">{q?.score.total ?? "—"}</td>
                      <td className={`py-3.5 pr-4 ${q ? toneText[labelTone(q.classifications.trend)] : ""}`}>{q && <><ToneDot tone={labelTone(q.classifications.trend)} className="mr-2" />{q.classifications.trend}</>}</td>
                      <td className={`py-3.5 pr-4 ${q ? toneText[labelTone(q.classifications.momentum)] : ""}`}>{q && <><ToneDot tone={labelTone(q.classifications.momentum)} className="mr-2" />{q.classifications.momentum}</>}</td>
                      <td className="py-3.5 pr-4 text-muted font-mono tabular text-[12px]">{q ? fmtDate(q.quote.asOf) : "—"}</td>
                      <td className="py-3.5 text-right"><WatchlistButton symbol={s} signedIn initial={true} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Container>
    </Shell>
  );
}
