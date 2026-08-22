import Link from "next/link";
import { PEGLogo } from "@/components/brand/PEGLogo";
import { Disclaimer } from "./Disclaimer";

const cols = [
  { title: "Product", links: [["Analyze", "/#analyze"], ["Pulse", "/pulse"], ["Compare", "/compare"], ["Pricing", "/pricing"]] },
  { title: "Research", links: [["Method", "/method"], ["Market Data", "/method#market-data"]] },
  { title: "Account", links: [["Watchlist", "/watchlist"], ["History", "/history"], ["Alerts", "/alerts"]] },
  { title: "Legal", links: [["Disclaimer", "/disclaimer"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t hairline">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <PEGLogo variant="short" />
            <p className="display mt-5 text-[26px] leading-[1.05] text-ink">Pinpoint the setup.<br /><em>Read the market.</em></p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="eyebrow mb-4">{c.title}</p>
              <ul className="space-y-2.5 text-[14px]">
                {c.links.map(([l, h]) => (
                  <li key={h}><Link href={h} className="text-ink-2 hover:text-ink transition-colors">{l}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 border-t hairline pt-8 grid gap-6 md:grid-cols-[1fr_auto] items-end">
          <Disclaimer compact />
          <p className="text-[12px] text-muted-2">© {new Date().getFullYear()} PEG Markets · pegmarkets.com</p>
        </div>
      </div>
    </footer>
  );
}
