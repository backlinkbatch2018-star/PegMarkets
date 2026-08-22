import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Section";
import { TickerSearch } from "./TickerSearch";

export type StateKind = "invalid" | "not_found" | "unsupported" | "insufficient" | "provider" | "limit" | "network";

const copy: Record<StateKind, { eyebrow: string; title: React.ReactNode; body: string }> = {
  invalid: { eyebrow: "Invalid ticker", title: <>That doesn&apos;t look like<br /><em>a US ticker.</em></>, body: "Symbols are one to five letters, such as NVDA, AAPL or BRK-B." },
  not_found: { eyebrow: "Unknown ticker", title: <>We couldn&apos;t find<br /><em>that symbol.</em></>, body: "Check the spelling, or search by company name below." },
  unsupported: { eyebrow: "Unsupported", title: <>PEG reads US stocks<br /><em>and ETFs.</em></>, body: "That symbol resolved to an instrument type PEG doesn't currently analyze." },
  insufficient: { eyebrow: "Insufficient history", title: <>Not enough sessions<br /><em>to read yet.</em></>, body: "PEG needs at least thirty trading sessions to compute a reliable brief. Recent listings won't have enough terrain yet." },
  provider: { eyebrow: "Data unavailable", title: <>The market data feed<br /><em>is unreachable.</em></>, body: "Our provider didn't respond. This is usually brief — try again in a moment." },
  network: { eyebrow: "Connection", title: <>Something interrupted<br /><em>the read.</em></>, body: "Please try again." },
  limit: { eyebrow: "Daily limit", title: <>You&apos;ve reached today&apos;s<br /><em>free reads.</em></>, body: "Free accounts include three analyses per rolling 24 hours. Pro unlocks 100 reads a day, saved history, watchlists and alerts." },
};

export function AnalysisState({ kind, symbol, resetsAt }: { kind: StateKind; symbol?: string; resetsAt?: number }) {
  const c = copy[kind];
  return (
    <Container className="py-16 sm:py-24">
      <div className="grid gap-10 lg:grid-cols-2 items-center">
        <div>
          <span className="eyebrow-pill">{c.eyebrow}</span>
          <h1 className="display mt-6 text-[44px] sm:text-[60px] text-ink">{c.title}</h1>
          <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-muted">{c.body}{symbol && kind !== "limit" ? ` (${symbol})` : ""}</p>
          {kind === "limit" ? (
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/pricing" className="btn btn-primary">Unlock Pro</Link>
              <span className="btn btn-secondary cursor-default">Come back tomorrow{resetsAt ? ` · resets ${new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }).format(new Date(resetsAt))} ET` : ""}</span>
            </div>
          ) : (
            <div className="mt-8"><TickerSearch size="md" showHorizon={false} /></div>
          )}
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[28px]">
          <Image src="/art/market-terrain-01.webp" alt="" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
        </div>
      </div>
    </Container>
  );
}
