"use client";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { PegScore } from "@/lib/quant/types";
import { PEG_SCORE_TOOLTIP } from "@/lib/quant/score";
import { Info } from "lucide-react";

const bandColor: Record<PegScore["band"], string> = {
  EXCEPTIONAL: "text-forest",
  STRONG: "text-forest",
  CONSTRUCTIVE: "text-moss",
  MIXED: "text-gold",
  WEAKENING: "text-coral",
  DEFENSIVE: "text-coral",
};

export function useCountUp(target: number, duration = 1100) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(target);
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      setV(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, reduce]);
  return v;
}

export function PEGScoreDisplay({ score, size = "lg", showBreakdown = false }: { score: PegScore; size?: "lg" | "md" | "sm"; showBreakdown?: boolean }) {
  const n = useCountUp(score.total);
  const numCls = size === "lg" ? "text-[120px] sm:text-[160px] lg:text-[184px]" : size === "md" ? "text-[88px]" : "text-[48px]";
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="eyebrow">PEG Score</span>
        <span className="group relative inline-flex">
          <Info size={13} className="text-muted-2" aria-label="About PEG Score" />
          <span role="tooltip" className="pointer-events-none absolute left-1/2 top-6 z-20 w-64 -translate-x-1/2 rounded-xl bg-ink px-3 py-2 text-[12px] leading-snug text-cream opacity-0 shadow-lift transition-opacity group-hover:opacity-100">
            {PEG_SCORE_TOOLTIP}
          </span>
        </span>
      </div>
      <div className="mt-1 flex items-end gap-4">
        <span className={`font-serif tabular leading-[0.85] tracking-[-0.04em] text-ink ${numCls}`}>{n}</span>
        <span className="mb-3 text-[14px] text-muted-2 font-mono">/ 100</span>
      </div>
      <p className={`mt-4 text-[13px] font-medium tracking-[0.18em] ${bandColor[score.band]}`}>{score.band}</p>
      {showBreakdown && (
        <ul className="mt-6 space-y-2 max-w-sm">
          {score.components.map((c) => (
            <li key={c.key} className="grid grid-cols-[1fr_auto] items-center gap-3 text-[12.5px]">
              <span className="text-muted">{c.label} <span className="text-muted-2">· {Math.round(c.weight * 100)}%</span></span>
              <span className="flex items-center gap-2">
                <span className="h-1 w-20 rounded-full bg-surface-3 overflow-hidden">
                  <span className="block h-full rounded-full bg-moss" style={{ width: `${c.score}%` }} />
                </span>
                <span className="font-mono tabular w-6 text-right text-ink">{c.score}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
