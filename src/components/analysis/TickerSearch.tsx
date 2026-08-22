"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import type { SymbolMatch } from "@/lib/market-data/types";
import { EXAMPLE_SYMBOLS } from "@/config/universe";

const HORIZONS = [["momentum", "Momentum"], ["swing", "Swing"], ["position", "Position"]] as const;
const TICKER_RE = /^[A-Za-z]{1,5}([.-][A-Za-z]{1,2})?$/;

export function TickerSearch({ size = "lg", defaultHorizon = "swing", autoFocus = false, showHorizon = true, showExamples = true, onNavigate }: { size?: "lg" | "md"; defaultHorizon?: string; autoFocus?: boolean; showHorizon?: boolean; showExamples?: boolean; onNavigate?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [horizon, setHorizon] = useState(defaultHorizon);
  const [matches, setMatches] = useState<SymbolMatch[]>([]);
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 1) return;
    abort.current?.abort();
    const ac = new AbortController();
    abort.current = ac;
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ac.signal });
        if (!r.ok) return;
        const j = (await r.json()) as { results: SymbolMatch[] };
        setMatches(j.results);
        setOpen(true);
        setHi(0);
      } catch { /* ignore */ }
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  function go(symbol: string) {
    const s = symbol.trim().toUpperCase();
    if (!TICKER_RE.test(s)) { setErr("Enter a US ticker such as NVDA or AAPL."); return; }
    setErr(null);
    setBusy(true);
    setOpen(false);
    onNavigate?.();
    router.push(`/analyze/${encodeURIComponent(s)}?h=${horizon}`);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (open && matches[hi]) go(matches[hi].symbol); else go(q);
  }

  const big = size === "lg";
  return (
    <div className="w-full max-w-[640px] mx-auto" ref={box}>
      <form onSubmit={submit} className="relative">
        <div className={`relative flex items-center rounded-full bg-white/80 border border-line-strong shadow-soft transition focus-within:bg-white focus-within:shadow-lift ${big ? "h-16 pl-6 pr-2" : "h-12 pl-4 pr-1.5"}`}>
          <Search size={big ? 18 : 16} className="text-muted-2 shrink-0" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setErr(null); if (!e.target.value.trim()) { setMatches([]); setOpen(false); } }}
            onFocus={() => matches.length && setOpen(true)}
            onKeyDown={(e) => {
              if (!open) return;
              if (e.key === "ArrowDown") { e.preventDefault(); setHi((v) => Math.min(v + 1, matches.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setHi((v) => Math.max(v - 1, 0)); }
              if (e.key === "Escape") setOpen(false);
            }}
            autoFocus={autoFocus}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="Search company or ticker"
            aria-label="Search company or ticker"
            aria-autocomplete="list"
            className={`flex-1 bg-transparent outline-none placeholder:text-muted-2 text-ink ${big ? "px-4 text-[17px]" : "px-3 text-[15px]"}`}
          />
          <button type="submit" disabled={busy} className={`btn btn-primary ${big ? "h-12 px-6" : "h-9 px-4 text-[13px]"}`}>
            {busy ? "Reading" : "Analyze"} <ArrowRight size={15} />
          </button>
        </div>
        {open && matches.length > 0 && (
          <ul role="listbox" className="absolute inset-x-2 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white shadow-lift border hairline">
            {matches.map((m, i) => (
              <li key={m.symbol} role="option" aria-selected={i === hi}>
                <button type="button" onMouseEnter={() => setHi(i)} onClick={() => go(m.symbol)} className={`flex w-full items-center justify-between px-5 py-3 text-left ${i === hi ? "bg-surface" : ""}`}>
                  <span><span className="font-mono font-medium text-ink">{m.symbol}</span><span className="ml-3 text-[13.5px] text-muted">{m.name}</span></span>
                  <span className="text-[11px] tracking-[0.1em] text-muted-2">{m.exchange}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>
      {err && <p className="mt-3 text-center text-[13px] text-coral">{err}</p>}
      <div className={`mt-4 flex flex-col items-center gap-4 sm:flex-row sm:justify-center ${showHorizon || showExamples ? "" : "hidden"}`}>
        {showHorizon && (
          <div className="flex rounded-full bg-surface p-1" role="radiogroup" aria-label="Horizon">
            {HORIZONS.map(([k, l]) => (
              <button key={k} type="button" role="radio" aria-checked={horizon === k} onClick={() => setHorizon(k)} className={`h-8 rounded-full px-4 text-[12.5px] font-medium transition ${horizon === k ? "bg-cream text-ink shadow-soft" : "text-muted hover:text-ink"}`}>{l}</button>
            ))}
          </div>
        )}
        {showExamples && (
          <div className="flex items-center gap-1 text-[12px] text-muted-2">
            <span className="mr-1">Try</span>
            {EXAMPLE_SYMBOLS.slice(0, 4).map((s) => (
              <button key={s} type="button" onClick={() => go(s)} className="font-mono rounded-full px-2 py-0.5 text-ink/70 hover:bg-surface hover:text-ink transition">{s}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
