"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export const ALERT_TYPES: [string, string][] = [
  ["score_enters_strong", "PEG Score enters Strong"],
  ["score_below_mixed", "PEG Score falls below Mixed"],
  ["price_crosses_50d", "Price crosses 50D average"],
  ["rs_changes", "Relative Strength changes classification"],
  ["regime_changes", "Market regime changes"],
];

export function AlertsManager({ alerts, canCreate }: { alerts: { id: string; symbol: string; type: string; active: boolean; lastTriggeredAt: string | null }[]; canCreate: boolean }) {
  const router = useRouter();
  const [symbol, setSymbol] = useState("");
  const [type, setType] = useState(ALERT_TYPES[0][0]);
  const [err, setErr] = useState<string | null>(null);
  async function create(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/alerts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ symbol, type }) });
    if (!r.ok) { setErr((await r.json()).error ?? "Could not create alert"); return; }
    setErr(null); setSymbol(""); router.refresh();
  }
  async function remove(id: string) {
    await fetch("/api/alerts", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    router.refresh();
  }
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
      <form onSubmit={create} className="rounded-[24px] border hairline bg-cream p-6 space-y-4">
        <p className="eyebrow">New alert</p>
        <input value={symbol} onChange={(e) => setSymbol(e.target.value.toUpperCase())} placeholder="Ticker" className="input h-11 font-mono uppercase" maxLength={8} aria-label="Ticker" />
        <select value={type} onChange={(e) => setType(e.target.value)} className="input h-11 appearance-none" aria-label="Alert type">
          {ALERT_TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <button className="btn btn-primary w-full" disabled={!canCreate}>Create alert</button>
        {!canCreate && <p className="text-[12px] text-muted">Alerts are a Pro feature.</p>}
        {err && <p className="text-[12px] text-coral">{err}</p>}
      </form>
      <div>
        {alerts.length === 0 ? <p className="text-[14px] text-muted">No alerts yet.</p> : (
          <ul className="divide-y divide-line border-y hairline">
            {alerts.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-4 py-4">
                <div><span className="font-mono font-medium">{a.symbol}</span><span className="ml-3 text-[13.5px] text-ink-2">{ALERT_TYPES.find(([k]) => k === a.type)?.[1] ?? a.type}</span><p className="text-[11.5px] text-muted-2 mt-0.5">{a.lastTriggeredAt ? `Last triggered ${a.lastTriggeredAt}` : "Not yet triggered · conditions are evaluated by the alert worker"}</p></div>
                <button onClick={() => remove(a.id)} className="btn btn-ghost btn-sm" aria-label="Delete alert"><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
