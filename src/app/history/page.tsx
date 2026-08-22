import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Shell } from "@/components/layout/Shell";
import { Container } from "@/components/ui/Section";
import { AccountHeader, DatabaseNotice, EmptyState } from "@/components/account/Gate";
import { listHistory } from "@/lib/account/service";
import { fmtTimestamp } from "@/lib/quant/format";

export const metadata: Metadata = { title: "History" };
export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in?redirect_url=/history");
  const rows = await listHistory(userId);
  return (
    <Shell>
      <AccountHeader eyebrow="History" title={<>Every read,<br /><em>as it was.</em></>} lede="Snapshots of each analysis you've run — quote, indicators, PEG Score, regime and the read at that moment." />
      <Container className="mt-12">
        {rows === null ? <DatabaseNotice /> : rows.length === 0 ? (
          <EmptyState title="No analyses saved yet." body="Analyses run while signed in are saved here automatically." cta="Analyze a ticker" href="/#analyze" />
        ) : (
          <ul className="divide-y divide-line border-y hairline">
            {rows.map((r) => (
              <li key={r.id}>
                <Link href={`/history/${r.id}`} className="grid grid-cols-[80px_1fr_auto_auto] sm:grid-cols-[100px_1fr_140px_120px_180px] items-center gap-4 py-4 hover:bg-surface/60 transition-colors px-2 -mx-2 rounded-xl">
                  <span className="font-mono font-medium">{r.symbol}</span>
                  <span className="text-[13.5px] text-muted truncate">{r.name}</span>
                  <span className="hidden sm:block text-[12px] text-muted">{r.regime ?? "—"}</span>
                  <span className="font-serif text-[22px] leading-none">{r.pegScore} <span className="text-[11px] font-sans tracking-[0.12em] text-forest">{r.band}</span></span>
                  <span className="text-[12px] font-mono tabular text-muted">{fmtTimestamp(new Date(r.createdAt).getTime())}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </Shell>
  );
}
