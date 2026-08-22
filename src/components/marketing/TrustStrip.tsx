import { Container } from "@/components/ui/Section";

const items = [
  { label: "Trend", icon: <path d="M3 17l5-6 4 3 6-8 3 3" /> },
  { label: "Momentum", icon: <><path d="M4 14c4-8 10-8 16 0" /><path d="M14 8l6 6-6 0" /></> },
  { label: "Relative Strength", icon: <><path d="M4 18h16" /><path d="M7 18V9" /><path d="M12 18V5" /><path d="M17 18v-7" /></> },
  { label: "Volume", icon: <><rect x="4" y="11" width="3" height="8" /><rect x="10.5" y="6" width="3" height="13" /><rect x="17" y="13" width="3" height="6" /></> },
  { label: "Volatility", icon: <path d="M3 12h3l2-6 3 12 3-9 2 5 2-2h3" /> },
];

export function TrustStrip() {
  return (
    <section className="py-14 sm:py-16">
      <Container>
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5 sm:gap-x-16">
          {items.map((it) => (
            <li key={it.label} className="inline-flex items-center gap-3 text-[12px] uppercase tracking-[0.18em] text-muted">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="text-ink/70">{it.icon}</svg>
              {it.label}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
