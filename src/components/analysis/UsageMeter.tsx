import Link from "next/link";
import type { AnalysisUsage } from "@/lib/analysis/types";

export function UsageMeter({ usage, signedIn }: { usage: AnalysisUsage; signedIn: boolean }) {
  if (usage.plan !== "free") return <span className="text-[12px] text-muted">{usage.remaining} of {usage.limit} reads remaining today · {usage.plan.toUpperCase()}</span>;
  const r = usage.remaining;
  return (
    <span className="inline-flex items-center gap-3 text-[12px] text-muted">
      <span className="inline-flex gap-1">
        {Array.from({ length: usage.limit }, (_, i) => <span key={i} className={`h-1.5 w-4 rounded-full ${i < usage.used ? "bg-ink/70" : "bg-surface-3"}`} />)}
      </span>
      {r === 0 ? "No free reads left today" : `${r} free read${r === 1 ? "" : "s"} remaining today`}
      {signedIn && r === 0 && <Link href="/pricing" className="text-forest underline-offset-2 hover:underline">Unlock Pro</Link>}
    </span>
  );
}
