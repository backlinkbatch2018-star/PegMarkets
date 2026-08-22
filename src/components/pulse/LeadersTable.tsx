import Link from "next/link";
import type { LeaderRow } from "@/lib/analysis/pulse";
import { fmtPct, fmtPrice, fmtPts } from "@/lib/quant/format";
import { labelTone, toneText, ToneDot } from "@/components/ui/Tone";

export function LeadersTable({ rows }: { rows: LeaderRow[] }) {
  return (
    <div className="overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[720px] text-[13.5px]">
        <thead>
          <tr className="text-left text-[10.5px] uppercase tracking-[0.14em] text-muted-2 border-b hairline">
            <th className="py-3 pr-4 font-medium">#</th>
            <th className="py-3 pr-4 font-medium">Symbol</th>
            <th className="py-3 pr-4 font-medium text-right">Price</th>
            <th className="py-3 pr-4 font-medium text-right">Day</th>
            <th className="py-3 pr-4 font-medium text-right">PEG Score</th>
            <th className="py-3 pr-4 font-medium">Trend</th>
            <th className="py-3 pr-4 font-medium">Momentum</th>
            <th className="py-3 pr-4 font-medium text-right">RS vs SPY 60D</th>
            <th className="py-3 font-medium text-right">20D</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r, i) => (
            <tr key={r.symbol} className="group hover:bg-surface/60 transition-colors">
              <td className="py-3.5 pr-4 font-mono text-muted-2">{String(i + 1).padStart(2, "0")}</td>
              <td className="py-3.5 pr-4"><Link href={`/analyze/${r.symbol}`} className="inline-flex flex-col"><span className="font-mono font-medium text-ink">{r.symbol}</span><span className="text-[11.5px] text-muted">{r.name}</span></Link></td>
              <td className="py-3.5 pr-4 text-right font-mono tabular">{fmtPrice(r.price)}</td>
              <td className={`py-3.5 pr-4 text-right font-mono tabular ${r.changePercent >= 0 ? "text-forest" : "text-coral"}`}>{fmtPct(r.changePercent)}</td>
              <td className="py-3.5 pr-4 text-right"><span className="inline-flex items-center gap-2"><span className="h-1 w-14 rounded-full bg-surface-3 overflow-hidden"><span className="block h-full bg-moss" style={{ width: `${r.score}%` }} /></span><span className="font-serif text-[20px] leading-none w-7 text-right">{r.score}</span></span></td>
              <td className={`py-3.5 pr-4 ${toneText[labelTone(r.trend)]}`}><ToneDot tone={labelTone(r.trend)} className="mr-2" />{r.trend}</td>
              <td className={`py-3.5 pr-4 ${toneText[labelTone(r.momentum)]}`}><ToneDot tone={labelTone(r.momentum)} className="mr-2" />{r.momentum}</td>
              <td className="py-3.5 pr-4 text-right font-mono tabular">{fmtPts(r.rs)}</td>
              <td className={`py-3.5 text-right font-mono tabular ${(r.roc20 ?? 0) >= 0 ? "text-forest" : "text-coral"}`}>{fmtPct(r.roc20)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
