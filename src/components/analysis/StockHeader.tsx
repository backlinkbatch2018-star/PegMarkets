import type { Quote } from "@/lib/market-data/types";
import { fmtPct, fmtPrice } from "@/lib/quant/format";
import { MarketTimestamp } from "./MarketTimestamp";

export function StockHeader({ quote, delayed }: { quote: Quote; delayed: boolean }) {
  const up = quote.changePercent >= 0;
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div>
        <div className="flex items-baseline gap-3">
          <h1 className="font-sans text-[44px] sm:text-[56px] font-semibold tracking-[-0.03em] leading-none text-ink">{quote.symbol}</h1>
          <span className="text-[12px] uppercase tracking-[0.14em] text-muted-2">{quote.exchange ?? quote.quoteType}</span>
        </div>
        <p className="display mt-2 text-[24px] sm:text-[30px] text-ink-2">{quote.name}</p>
      </div>
      <div className="md:text-right">
        <div className="flex items-baseline gap-3 md:justify-end">
          <span className="font-mono tabular text-[34px] sm:text-[40px] leading-none text-ink">{fmtPrice(quote.price, quote.currency)}</span>
          <span className={`font-mono tabular text-[16px] ${up ? "text-forest" : "text-coral"}`}>{fmtPct(quote.changePercent)}</span>
        </div>
        <MarketTimestamp asOf={quote.asOf} marketState={quote.marketState} delayed={delayed} className="mt-2 md:justify-end" />
      </div>
    </div>
  );
}
