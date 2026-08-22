import Link from "next/link";
import { Shell } from "@/components/layout/Shell";
import { Container } from "@/components/ui/Section";
import { TickerSearch } from "@/components/analysis/TickerSearch";

export default function NotFound() {
  return (
    <Shell>
      <Container className="py-24 text-center">
        <span className="eyebrow-pill">404</span>
        <h1 className="display mt-6 text-[48px] sm:text-[68px]">Off the<br /><em>map.</em></h1>
        <p className="mt-4 text-[15px] text-muted">That page doesn&apos;t exist. Try a ticker instead.</p>
        <div className="mt-8"><TickerSearch size="md" showHorizon={false} /></div>
        <Link href="/" className="mt-6 inline-block text-[13px] underline underline-offset-4">Back home</Link>
      </Container>
    </Shell>
  );
}
