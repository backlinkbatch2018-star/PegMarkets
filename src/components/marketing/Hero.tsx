import { TickerSearch } from "@/components/analysis/TickerSearch";
import { Container } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";

export function Hero() {
  return (
    <section className="relative pt-16 pb-10 sm:pt-24 sm:pb-14">
      <Container>
        <div className="mx-auto flex max-w-[760px] flex-col items-center text-center">
          <Reveal><span className="eyebrow-pill">AI Market Intelligence</span></Reveal>
          <Reveal delay={0.08}>
            <h1 className="display mt-7 text-[52px] sm:text-[76px] lg:text-[92px] text-ink">
              Pinpoint the setup.<br /><em>Read the market.</em>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-6 max-w-[520px] text-[16px] sm:text-[18px] leading-relaxed text-muted">
              Turn any ticker into a clear read on trend, momentum, relative strength and risk.
            </p>
          </Reveal>
          <Reveal delay={0.24} className="mt-10 w-full" id="analyze">
            <TickerSearch size="lg" autoFocus={false} />
          </Reveal>
          <Reveal delay={0.32}>
            <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[12px] text-muted-2">
              {["Free account · 3 reads a day", "Real market data", "AI-assisted research"].map((t) => (
                <li key={t} className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-moss" />{t}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
