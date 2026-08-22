import type { AIRead } from "@/lib/ai/schema";

const scenarios = [
  { key: "continuation", label: "Continuation", tone: "bg-moss", text: (r: AIRead) => r.continuationScenario, hint: "Trend holds above key averages, relative strength persists, momentum confirms." },
  { key: "stall", label: "Stall", tone: "bg-gold", text: (r: AIRead) => r.stallScenario, hint: "Momentum loses acceleration, price compresses, relative strength flattens." },
  { key: "break", label: "Break", tone: "bg-coral", text: (r: AIRead) => r.breakScenario, hint: "Trend structure deteriorates, support fails, risk expands." },
] as const;

export function ScenarioMap({ read, dark = false }: { read: AIRead; dark?: boolean }) {
  return (
    <div className="grid gap-px bg-line/60 rounded-3xl overflow-hidden md:grid-cols-3">
      {scenarios.map((s, i) => (
        <div key={s.key} className={`${dark ? "bg-charcoal text-cream" : "bg-cream"} p-7 sm:p-8 flex flex-col`}>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-muted-2">0{i + 1}</span>
            <span className={`h-2 w-2 rounded-full ${s.tone}`} />
          </div>
          <p className="display mt-8 text-[30px] uppercase tracking-[0.04em] font-sans font-semibold text-[22px]">{s.label}</p>
          <p className={`mt-1 text-[12px] ${dark ? "text-cream/55" : "text-muted-2"}`}>{s.hint}</p>
          <p className={`mt-6 text-[14.5px] leading-relaxed ${dark ? "text-cream/85" : "text-ink-2"}`}>{s.text(read)}</p>
        </div>
      ))}
    </div>
  );
}
