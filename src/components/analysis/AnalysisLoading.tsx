"use client";
import { useEffect, useState } from "react";

const steps = ["Reading price structure", "Measuring momentum", "Comparing relative strength", "Mapping volatility", "Reading market conditions", "Preparing the brief"];

export function AnalysisLoading({ symbol }: { symbol?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % steps.length), 1400);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="mx-auto max-w-[1320px] px-5 sm:px-8 py-20 sm:py-28">
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <svg viewBox="0 0 320 160" className="w-72 h-auto" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <path key={k} d={`M10 ${140 - k * 18} C 80 ${110 - k * 20}, 140 ${150 - k * 22}, 200 ${95 - k * 16} S 290 ${120 - k * 18}, 310 ${80 - k * 12}`} fill="none" stroke="#171714" strokeOpacity={0.12 + k * 0.06} strokeWidth="1.2" pathLength={1}
              style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: `peg-draw 2.4s var(--ease-out-expo) ${k * 0.15}s infinite alternate` }} />
          ))}
          <circle cx="214" cy="86" r="4" fill="#171714" style={{ animation: "peg-breathe 1.6s ease-in-out infinite" }} />
        </svg>
        {symbol && <p className="mt-8 font-sans text-[28px] font-semibold tracking-[-0.02em] text-ink">{symbol}</p>}
        <p key={i} className="mt-2 text-[15px] text-muted animate-rise">{steps[i]}</p>
      </div>
    </div>
  );
}
