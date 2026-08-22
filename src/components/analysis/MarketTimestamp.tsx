import { fmtTimestamp } from "@/lib/quant/format";
import type { Quote } from "@/lib/market-data/types";

const stateLabel: Record<Quote["marketState"], string> = { PRE: "Pre-market", REGULAR: "Market open", POST: "After hours", CLOSED: "Market closed", UNKNOWN: "" };

export function MarketTimestamp({ asOf, marketState, delayed, className = "" }: { asOf: number; marketState?: Quote["marketState"]; delayed: boolean; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted ${className}`}>
      <span className="font-mono tabular">{fmtTimestamp(asOf)}</span>
      {marketState && stateLabel[marketState] && (
        <span className="inline-flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${marketState === "REGULAR" ? "bg-moss" : "bg-surface-3"}`} />
          {stateLabel[marketState]}
        </span>
      )}
      {delayed && <span className="text-muted-2">Data may be delayed</span>}
    </div>
  );
}
