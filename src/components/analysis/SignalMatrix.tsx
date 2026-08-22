import type { SignalRow } from "@/lib/quant/types";
import { fmtSignal } from "@/lib/quant/format";
import { toneText, ToneDot } from "@/components/ui/Tone";

export function SignalMatrix({ rows, compact = false }: { rows: SignalRow[]; compact?: boolean }) {
  return (
    <div className="divide-y divide-line">
      {rows.map((r) => (
        <div key={r.key} className={`grid items-center gap-3 ${compact ? "py-3 grid-cols-[1fr_auto_auto]" : "py-4 grid-cols-[1fr_auto] sm:grid-cols-[1.4fr_1fr_1fr_auto]"}`}>
          <span className="text-[14px] text-ink">{r.label}</span>
          <span className={`font-mono tabular text-[14px] ${r.value === null ? "text-muted-2" : "text-ink"} ${compact ? "" : "sm:text-right"}`}>{r.value === null ? (r.format === "number" && r.key === "trend" ? "" : "Unavailable") : fmtSignal(r.value, r.format)}</span>
          <span className={`inline-flex items-center gap-2 text-[13px] font-medium ${toneText[r.tone]} ${compact ? "justify-end" : "col-span-2 sm:col-span-1 sm:justify-end"}`}><ToneDot tone={r.tone} />{r.classification}</span>
          {!compact && <span className="hidden sm:block text-[10.5px] uppercase tracking-[0.12em] text-muted-2 text-right w-20">{r.kind}</span>}
        </div>
      ))}
    </div>
  );
}
