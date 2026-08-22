"use client";
import Link from "next/link";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-[1320px] px-5 sm:px-8 py-24 text-center">
      <span className="eyebrow-pill">Something interrupted the read</span>
      <h1 className="display mt-6 text-[48px] sm:text-[64px]">Let&apos;s try<br /><em>that again.</em></h1>
      <div className="mt-8 flex justify-center gap-3"><button onClick={reset} className="btn btn-primary">Retry</button><Link href="/" className="btn btn-secondary">Home</Link></div>
    </main>
  );
}
