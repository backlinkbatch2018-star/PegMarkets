import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";

export function PricingCTA() {
  return (
    <section className="relative py-28 sm:py-40 overflow-hidden">
      <Image src="/art/pricing-glow.webp" alt="" fill sizes="100vw" className="object-cover opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-b from-canvas via-canvas/40 to-canvas" />
      <Container className="relative z-10">
        <Reveal>
          <div className="mx-auto max-w-[640px] text-center">
            <h2 className="display text-[44px] sm:text-[60px] lg:text-[68px]">Start reading the market<br /><em>with more clarity.</em></h2>
            <p className="mt-5 text-[15.5px] text-muted">Free account. Three reads a day, no card required.</p>
            <Link href="/#analyze" className="btn btn-primary mt-8 h-12 px-7">Analyze a ticker</Link>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
