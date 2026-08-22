"use client";
import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, ComposedChart } from "recharts";
import type { Bar as PriceBar } from "@/lib/market-data/types";
import { smaSeries } from "@/lib/quant/indicators";
import { fmtCompact, fmtPrice, fmtDate } from "@/lib/quant/format";

type Period = "1M" | "3M" | "6M" | "1Y";
const PERIOD_BARS: Record<Period, number> = { "1M": 22, "3M": 64, "6M": 128, "1Y": 252 };
const MAS = [{ key: "sma20", label: "20D", len: 20, color: "#8d9671" }, { key: "sma50", label: "50D", len: 50, color: "#c6a773" }, { key: "sma200", label: "200D", len: 200, color: "#68655e" }] as const;

export function PriceChart({ bars, symbol }: { bars: PriceBar[]; symbol: string }) {
  const [period, setPeriod] = useState<Period>("6M");
  const [mas, setMas] = useState<Record<string, boolean>>({ sma20: true, sma50: true, sma200: false });

  const data = useMemo(() => {
    const closes = bars.map((b) => b.close);
    const s20 = smaSeries(closes, 20), s50 = smaSeries(closes, 50), s200 = smaSeries(closes, 200);
    const rows = bars.map((b, i) => ({ t: b.time, close: b.close, volume: b.volume, sma20: s20[i], sma50: s50[i], sma200: s200[i] }));
    return rows.slice(-PERIOD_BARS[period]);
  }, [bars, period]);

  const min = Math.min(...data.map((d) => d.close)), max = Math.max(...data.map((d) => d.close));
  const pad = (max - min) * 0.08 || 1;
  const up = data.length > 1 && data[data.length - 1].close >= data[0].close;
  const stroke = up ? "#687359" : "#c57161";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex gap-1 rounded-full bg-surface p-1">
          {(Object.keys(PERIOD_BARS) as Period[]).map((p) => (
            <button key={p} onClick={() => setPeriod(p)} className={`h-8 rounded-full px-3.5 text-[12.5px] font-medium transition ${period === p ? "bg-ink text-cream shadow-soft" : "text-muted hover:text-ink"}`}>{p}</button>
          ))}
        </div>
        <div className="flex gap-4 text-[12px]">
          {MAS.map((m) => (
            <label key={m.key} className="inline-flex cursor-pointer items-center gap-1.5 text-muted select-none">
              <input type="checkbox" className="sr-only" checked={mas[m.key]} onChange={() => setMas((v) => ({ ...v, [m.key]: !v[m.key] }))} />
              <span className={`h-2 w-4 rounded-full transition ${mas[m.key] ? "" : "opacity-25"}`} style={{ background: m.color }} />
              {m.label}
            </label>
          ))}
        </div>
      </div>
      <div className="h-[300px] sm:h-[360px] -mx-2 touch-pan-x">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`fill-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={stroke} stopOpacity={0.22} />
                <stop offset="100%" stopColor={stroke} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="rgba(23,23,20,0.07)" />
            <XAxis dataKey="t" tickFormatter={(t) => new Intl.DateTimeFormat("en-US", { month: "short", day: period === "1M" ? "numeric" : undefined, timeZone: "America/New_York" }).format(new Date(t))} tick={{ fontSize: 11, fill: "#8f8b82" }} axisLine={false} tickLine={false} minTickGap={72} interval="preserveStartEnd" />
            <YAxis domain={[min - pad, max + pad]} orientation="right" tick={{ fontSize: 11, fill: "#8f8b82", fontFamily: "var(--font-geist-mono)" }} axisLine={false} tickLine={false} width={56} tickFormatter={(v) => v.toFixed(0)} />
            <Tooltip content={<ChartTip mas={mas} />} cursor={{ stroke: "rgba(23,23,20,0.25)", strokeDasharray: "3 3" }} />
            <Area type="monotone" dataKey="close" stroke={stroke} strokeWidth={1.6} fill={`url(#fill-${symbol})`} dot={false} isAnimationActive={true} animationDuration={900} />
            {MAS.filter((m) => mas[m.key]).map((m) => (
              <Line key={m.key} type="monotone" dataKey={m.key} stroke={m.color} strokeWidth={1.1} dot={false} isAnimationActive={false} connectNulls={false} />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="h-[56px] -mx-2 mt-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
            <Bar dataKey="volume" fill="rgba(23,23,20,0.14)" isAnimationActive={false} />
            <YAxis hide orientation="right" width={56} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-[11px] text-muted-2">Daily closes · volume below · moving averages computed from the same series</p>
    </div>
  );
}

type Row = { t: number; close: number; volume: number; sma20: number | null; sma50: number | null; sma200: number | null };
function ChartTip({ active, payload, mas }: { active?: boolean; payload?: { payload: Row }[]; mas: Record<string, boolean> }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl bg-ink px-3.5 py-2.5 text-[12px] text-cream shadow-lift">
      <p className="text-cream/60 mb-1">{fmtDate(d.t)}</p>
      <p className="font-mono tabular">Price <b className="font-medium">{fmtPrice(d.close)}</b></p>
      <p className="font-mono tabular text-cream/80">Volume {fmtCompact(d.volume)}</p>
      {MAS.filter((m) => mas[m.key] && d[m.key] !== null).map((m) => (
        <p key={m.key} className="font-mono tabular" style={{ color: m.color }}>{m.label} {fmtPrice(d[m.key])}</p>
      ))}
    </div>
  );
}
export { AreaChart };
