import Image from "next/image";
import { Container } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";

const principles = [
  "Respect changing market conditions.",
  "Follow price action rather than narratives.",
  "Recognize momentum when it is present.",
  "Preserve capital when conditions deteriorate.",
  "Remain patient when conditions are poor.",
  "Use the flexibility individual traders have that institutions do not.",
];

export function Founder() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <Reveal>
            <div className="relative mb-8 h-[220px] w-[220px] sm:h-[260px] sm:w-[260px] overflow-hidden rounded-[28px] shadow-lift">
              <Image src="/brand/founder.webp" alt="James DePorre, founder of PEG Markets" fill sizes="260px" className="object-cover" />
            </div>
            <span className="eyebrow-pill">Founder</span>
            <h2 className="display mt-6 text-[42px] sm:text-[52px]">James <em>&ldquo;RevShark&rdquo;</em> DePorre</h2>
            <p className="mt-6 text-[17px] sm:text-[19px] leading-relaxed text-ink-2 font-serif">Built around a simple philosophy: markets change, and individual traders gain an advantage by adapting faster.</p>
            <p className="mt-5 text-[15px] leading-relaxed text-muted">PEG Markets encodes that approach as a method rather than a personality. Every read starts from observable price action, weighs it against the broad market, and states plainly what would have to change for the setup to weaken.</p>
            <a href="https://x.com/RevShark" target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-[13px] text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink">@RevShark on X</a>
          </Reveal>
          <Reveal delay={0.1}>
            <ol className="border-t hairline">
              {principles.map((p, k) => (
                <li key={p} className="grid grid-cols-[48px_1fr] items-baseline gap-4 border-b hairline py-5">
                  <span className="font-mono text-[12px] text-muted-2">0{k + 1}</span>
                  <p className="font-serif text-[22px] sm:text-[24px] leading-snug text-ink">{p}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
