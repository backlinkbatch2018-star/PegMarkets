import Link from "next/link";
import { Container } from "@/components/ui/Section";

export function DatabaseNotice() {
  return (
    <div className="rounded-[24px] border hairline bg-cream p-8 text-[14px] text-muted">
      <p className="font-serif text-[24px] text-ink">Storage isn&apos;t configured yet.</p>
      <p className="mt-2">Saved history, watchlists and alerts require a database connection (<code className="font-mono text-[12px]">DATABASE_URL</code>). Anonymous analysis continues to work without it.</p>
    </div>
  );
}

export function AccountHeader({ eyebrow, title, lede }: { eyebrow: string; title: React.ReactNode; lede?: string }) {
  return (
    <Container className="pt-10 sm:pt-16">
      <span className="eyebrow-pill">{eyebrow}</span>
      <h1 className="display mt-6 text-[44px] sm:text-[60px]">{title}</h1>
      {lede && <p className="mt-4 max-w-md text-[15px] text-muted">{lede}</p>}
    </Container>
  );
}

export function EmptyState({ title, body, cta, href }: { title: string; body: string; cta: string; href: string }) {
  return (
    <div className="rounded-[28px] bg-surface p-10 text-center">
      <p className="font-serif text-[28px]">{title}</p>
      <p className="mt-2 text-[13.5px] text-muted">{body}</p>
      <Link href={href} className="btn btn-primary btn-sm mt-6">{cta}</Link>
    </div>
  );
}
