/**
 * Deterministic interpretation used when the AI read is unavailable.
 * Sentences are templated from real computed values only.
 */
import type { AIRead } from "@/lib/ai/schema";
import type { Indicators, Classifications, PegScore, MarketRegime } from "@/lib/quant/types";
import { fmtPct, fmtPts } from "@/lib/quant/format";

export function buildFallbackRead(symbol: string, i: Indicators, c: Classifications, s: PegScore, r: MarketRegime | null): AIRead {
  const above = [i.distSma20Pct !== null && i.distSma20Pct > 0 && "20-day", i.distSma50Pct !== null && i.distSma50Pct > 0 && "50-day", i.distSma200Pct !== null && i.distSma200Pct > 0 && "200-day"].filter(Boolean) as string[];
  const structure = above.length === 3 ? "above all three major trend averages" : above.length === 0 ? "below its major trend averages" : `above its ${above.join(" and ")} average${above.length > 1 ? "s" : ""} but not all three`;
  const rsTxt = i.rsVsSpy60 !== null ? `${i.rsVsSpy60 >= 0 ? "outperforming" : "lagging"} SPY by ${Math.abs(i.rsVsSpy60).toFixed(1)} points over 60 days` : "relative strength is unavailable";
  const momTxt = i.roc20 !== null ? `20-day change of ${fmtPct(i.roc20)} indicates ${c.momentum.toLowerCase()} momentum` : "momentum is unavailable";

  const supports: string[] = [];
  const risks: string[] = [];
  if (above.length >= 2) supports.push(`Price is ${structure}, which keeps trend structure ${c.trend.toLowerCase()}.`); else risks.push(`Price is ${structure}, which leaves trend structure ${c.trend.toLowerCase()}.`);
  if (i.rsVsSpy60 !== null && i.rsVsSpy60 > 0) supports.push(`Relative strength of ${fmtPts(i.rsVsSpy60)} vs SPY over 60 days indicates the stock is ${c.relativeStrength.toLowerCase()}.`); else if (i.rsVsSpy60 !== null) risks.push(`Relative strength of ${fmtPts(i.rsVsSpy60)} vs SPY over 60 days suggests the stock is ${c.relativeStrength.toLowerCase()}.`);
  if (i.roc20 !== null && i.roc20 > 0) supports.push(`A ${momTxt}.`); else if (i.roc20 !== null) risks.push(`A ${momTxt}.`);
  if (i.relativeVolume !== null && c.volume === "Confirming") supports.push(`Relative volume of ${i.relativeVolume.toFixed(2)}× on an up session suggests participation is confirming.`);
  if (i.distSma20Pct !== null && i.distSma20Pct > 8) risks.push(`Price sits ${fmtPct(i.distSma20Pct)} above its 20-day average, so short-term extension is elevated.`);
  if (i.atrPct !== null && i.atrPct > 3.5) risks.push(`ATR of ${i.atrPct.toFixed(2)}% of price indicates ${c.volatility.toLowerCase()} volatility.`);
  if (i.maxDrawdown60 !== null && i.maxDrawdown60 < -15) risks.push(`A recent drawdown of ${i.maxDrawdown60.toFixed(1)}% shows how much risk has been expanding.`);
  if (i.rsi14 !== null && i.rsi14 > 75) risks.push(`RSI of ${i.rsi14.toFixed(0)} is in overbought territory.`);
  if (r && (r.label === "DEFENSIVE" || r.label === "MIXED")) risks.push(`The broad-market regime is ${r.label.toLowerCase()}, which tends to make follow-through less reliable.`); else if (r) supports.push(`A ${r.label.toLowerCase()} market regime currently supports individual setups.`);
  while (supports.length < 3) supports.push(`PEG Score of ${s.total} places the setup in the ${s.band.toLowerCase()} band.`);
  while (risks.length < 3) risks.push(i.distFrom52wHighPct !== null ? `Price is ${fmtPct(i.distFrom52wHighPct)} from its 52-week high, a reference level worth monitoring.` : "Risk dimensions are limited by available history.");

  return {
    summary: `${symbol} is currently ${structure} and is ${rsTxt}. The ${momTxt}. Broad conditions are ${r ? r.label.toLowerCase() : "unavailable"}, and a PEG Score of ${s.total} places the setup in the ${s.band.toLowerCase()} band.`,
    setup: `Observable data currently describes a ${c.trend.toLowerCase()} trend with ${c.momentum.toLowerCase()} momentum and ${c.risk.toLowerCase()} risk.`,
    supports: supports.slice(0, 3),
    risks: risks.slice(0, 3),
    watchNext: [
      i.sma20 !== null ? `Whether price holds above the 20-day average near ${i.sma20.toFixed(2)}.` : "Whether short-term trend support holds.",
      "Whether relative strength vs SPY continues to expand or begins to flatten.",
      "Whether volume expands on up sessions or on down sessions.",
    ],
    continuationScenario: `Continuation would be characterized by price remaining ${above.length >= 2 ? "above" : "reclaiming"} the 20 and 50-day averages, relative strength vs SPY staying ${i.rsVsSpy60 !== null && i.rsVsSpy60 > 0 ? "positive" : "improving"}, and 20-day momentum holding above zero with volume confirming.`,
    stallScenario: `A stall would be characterized by 20-day momentum fading toward zero, price compressing around the 20-day average${i.sma20 !== null ? ` (${i.sma20.toFixed(2)})` : ""}, and relative strength flattening while volatility contracts.`,
    breakScenario: `A break would be characterized by a loss of the 50-day average${i.sma50 !== null ? ` (${i.sma50.toFixed(2)})` : ""}, relative strength turning negative, and ATR expanding on down sessions.`,
    plainEnglish: `The stock is ${above.length >= 2 ? "in an uptrend" : "not in a clear uptrend"} and ${i.rsVsSpy60 !== null && i.rsVsSpy60 > 0 ? "doing better than the overall market" : "not doing better than the overall market"}. The main things to watch are whether it holds its trend averages and whether it keeps outperforming.`,
  };
}
