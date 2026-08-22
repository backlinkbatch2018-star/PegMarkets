import { Shell } from "@/components/layout/Shell";
import { Hero } from "@/components/marketing/Hero";
import { HeroVisual } from "@/components/marketing/HeroVisual";
import { TrustStrip } from "@/components/marketing/TrustStrip";
import { Story } from "@/components/marketing/Story";
import { Features } from "@/components/marketing/Features";
import { DarkSection } from "@/components/marketing/DarkSection";
import { Founder } from "@/components/marketing/Founder";
import { PricingCTA } from "@/components/marketing/PricingCTA";
import { getFeatured } from "@/lib/analysis/featured";
import { site } from "@/config/site";

/** Market data + AI can exceed the default serverless timeout. */
export const maxDuration = 60;

export const revalidate = 600;

export default async function HomePage() {
  const [f, g] = await Promise.all([getFeatured("NVDA"), getFeatured("AMD")]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: site.name,
    url: site.url,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    description: site.description,
    offers: [{ "@type": "Offer", price: "0", priceCurrency: "USD", name: "Free" }, { "@type": "Offer", price: "19", priceCurrency: "USD", name: "Pro" }, { "@type": "Offer", price: "49", priceCurrency: "USD", name: "Desk" }],
  };
  return (
    <Shell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <HeroVisual f={f} />
      <TrustStrip />
      <Story f={f} />
      <Features f={f} g={g} />
      <DarkSection f={f} />
      <Founder />
      <PricingCTA />
    </Shell>
  );
}
