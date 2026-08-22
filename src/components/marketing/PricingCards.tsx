import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";

const tiers = [
  { name: "Free", price: "$0", period: "", art: "/art/pricing-free.webp", cta: "Analyze free", href: "/sign-up", note: "Free account, no card required.", features: ["3 analyses / day", "PEG Score", "Market Regime", "Market Terrain", "Basic AI Read", "2-symbol Compare", "Market Pulse", "Share links"] },
  { name: "Pro", price: "$19", period: "/ month", art: "/art/pricing-pro.webp", cta: "Go Pro", href: "/sign-up?plan=pro", popular: true, features: ["100 analyses / day", "Full AI analysis", "Advanced signals", "4-symbol comparison", "Saved history", "Watchlists", "Share-image export", "Custom alerts", "Historical PEG Scores"] },
  { name: "Desk", price: "$49", period: "/ month", art: "/art/pricing-desk.webp", cta: "Get Desk", href: "/sign-up?plan=desk", features: ["500 analyses / day", "Everything in Pro", "Scanner", "50-symbol watchlists", "Custom screen rules", "CSV export", "Advanced rankings", "Morning market brief", "Priority processing"] },
];

export function PricingCards() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {tiers.map((t) => (
        <div key={t.name} className={`relative flex flex-col rounded-[28px] border p-6 sm:p-7 ${t.popular ? "border-ink/20 bg-cream shadow-lift" : "hairline bg-cream/70"}`}>
          {t.popular && <span className="absolute right-6 top-6 rounded-full bg-ink px-3 py-1 text-[10.5px] uppercase tracking-[0.14em] text-cream">Most popular</span>}
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
            <Image src={t.art} alt="" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />
          </div>
          <p className="eyebrow mt-6">{t.name} plan</p>
          <p className="mt-2 flex items-baseline gap-1"><span className="font-serif text-[48px] leading-none">{t.price}</span><span className="text-[13px] text-muted">{t.period}</span></p>
          <ul className="mt-6 space-y-2.5 text-[13.5px] text-ink-2">
            {t.features.map((f) => <li key={f} className="flex gap-2.5"><Check size={14} className="mt-[3px] shrink-0 text-forest" />{f}</li>)}
          </ul>
          <div className="mt-8 pt-4">
            <Link href={t.href} className={`btn w-full ${t.popular ? "btn-primary" : "btn-secondary"}`}>{t.cta}</Link>
            {t.note && <p className="mt-2 text-center text-[11.5px] text-muted-2">{t.note}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
