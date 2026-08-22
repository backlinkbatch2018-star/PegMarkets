"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, X } from "lucide-react";

export function CompareForm({ initial, max }: { initial: string[]; max: number }) {
  const router = useRouter();
  const [syms, setSyms] = useState<string[]>(initial.length ? initial : ["", ""]);
  const [err, setErr] = useState<string | null>(null);
  function update(i: number, v: string) { setSyms((s) => s.map((x, k) => (k === i ? v.toUpperCase() : x))); }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = syms.map((s) => s.trim()).filter(Boolean);
    if (clean.length < 2) { setErr("Enter at least two tickers."); return; }
    if (clean.some((s) => !/^[A-Z]{1,5}([.-][A-Z]{1,2})?$/.test(s))) { setErr("Use US tickers such as NVDA or AMD."); return; }
    setErr(null);
    router.push(`/compare?s=${clean.slice(0, max).join(",")}`);
  }
  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
      {syms.map((s, i) => (
        <div key={i} className="relative">
          <input value={s} onChange={(e) => update(i, e.target.value)} placeholder={["NVDA", "AMD", "AVGO", "TSM"][i] ?? "TICKER"} className="input h-11 w-32 font-mono uppercase text-[14px] pr-8" maxLength={8} aria-label={`Ticker ${i + 1}`} />
          {syms.length > 2 && <button type="button" onClick={() => setSyms((x) => x.filter((_, k) => k !== i))} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-2 hover:text-ink" aria-label="Remove"><X size={14} /></button>}
        </div>
      ))}
      {syms.length < max && <button type="button" onClick={() => setSyms((x) => [...x, ""])} className="btn btn-ghost btn-sm">+ Add</button>}
      <button type="submit" className="btn btn-primary h-11">Compare <ArrowRight size={15} /></button>
      {err && <p className="w-full text-[13px] text-coral">{err}</p>}
    </form>
  );
}
