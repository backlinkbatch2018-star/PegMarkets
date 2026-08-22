import type { AIRead as Read } from "@/lib/ai/schema";

export function AIRead({ read, source, symbol }: { read: Read; source: "ai" | "fallback"; symbol: string }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
      <div>
        <span className="eyebrow-pill">The Read</span>
        <h2 className="display mt-6 text-[40px] sm:text-[48px] text-ink">What the data<br /><em>currently says.</em></h2>
        <p className="mt-5 text-[13px] leading-relaxed text-muted max-w-xs">
          {source === "ai" ? "AI interpretation of the computed measurements above. It reads only supplied values and does not use news or forecasts." : "Deterministic interpretation generated from the computed measurements. The AI read is unavailable right now."}
        </p>
      </div>
      <div className="space-y-7">
        <p className="font-serif text-[24px] sm:text-[28px] leading-[1.35] text-ink">{read.summary}</p>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="border-l-2 border-moss pl-5">
            <p className="eyebrow mb-2">Setup</p>
            <p className="text-[15px] leading-relaxed text-ink-2">{read.setup}</p>
          </div>
          <div className="border-l-2 border-gold pl-5">
            <p className="eyebrow mb-2">In plain English</p>
            <p className="text-[15px] leading-relaxed text-ink-2">{read.plainEnglish}</p>
          </div>
        </div>
        {read.watchNext.length > 0 && (
          <div>
            <p className="eyebrow mb-3">What deserves attention next</p>
            <ul className="space-y-2">
              {read.watchNext.map((w, i) => (
                <li key={i} className="flex gap-3 text-[14.5px] leading-relaxed text-ink-2"><span className="font-mono text-[11px] text-muted-2 mt-1.5">{String(i + 1).padStart(2, "0")}</span>{w}</li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-[11.5px] text-muted-2">Interpretation for {symbol} · not investment advice</p>
      </div>
    </div>
  );
}
