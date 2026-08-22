import type { Metadata } from "next";
import { Shell } from "@/components/layout/Shell";
import { Container } from "@/components/ui/Section";
import { PricingCards } from "@/components/marketing/PricingCards";
import { PricingCTA } from "@/components/marketing/PricingCTA";

export const metadata: Metadata = { title: "Pricing", description: "Free, Pro and Desk plans for PEG Markets. Start with three free analyses a day — no account required." };

export default function PricingPage() {
  return (
    <Shell>
      <Container className="pt-12 sm:pt-20">
        <div className="mx-auto max-w-[680px] text-center">
          <span className="eyebrow-pill">Pricing</span>
          <h1 className="display mt-6 text-[48px] sm:text-[68px]">Flexible plans for<br /><em>every kind of read.</em></h1>
          <p className="mt-5 text-[15.5px] text-muted">Start free without an account. Upgrade when you want history, watchlists, alerts and deeper comparison.</p>
        </div>
        <div className="mt-14"><PricingCards /></div>
        <p className="mt-8 text-center text-[12px] text-muted-2">Billing is handled securely at checkout. Subscriptions can be cancelled at any time. Market data may be delayed.</p>
      </Container>
      <PricingCTA />
    </Shell>
  );
}
