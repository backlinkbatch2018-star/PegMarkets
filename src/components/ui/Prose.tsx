import { Shell } from "@/components/layout/Shell";
import { Container } from "@/components/ui/Section";

export function LegalPage({ eyebrow, title, updated, children }: { eyebrow: string; title: React.ReactNode; updated: string; children: React.ReactNode }) {
  return (
    <Shell>
      <Container className="pt-12 sm:pt-20 pb-10">
        <div className="max-w-[720px]">
          <span className="eyebrow-pill">{eyebrow}</span>
          <h1 className="display mt-6 text-[44px] sm:text-[60px]">{title}</h1>
          <p className="mt-3 text-[12px] text-muted-2">Last updated {updated}</p>
          <div className="mt-10 space-y-6 text-[15.5px] leading-relaxed text-ink-2 [&_h2]:font-serif [&_h2]:text-[28px] [&_h2]:text-ink [&_h2]:mt-10 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5">{children}</div>
        </div>
      </Container>
    </Shell>
  );
}
