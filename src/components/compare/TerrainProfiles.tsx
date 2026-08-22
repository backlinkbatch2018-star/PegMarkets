import type { QuantResult } from "@/lib/analysis/service";
import { terrainParams } from "@/components/analysis/MarketTerrain";

/** Compact side-by-side terrain profiles: one ridge per symbol. */
export function TerrainProfiles({ items }: { items: QuantResult[] }) {
  const W = 600, H = 160;
  return (
    <div className={`grid gap-5 ${items.length > 2 ? "md:grid-cols-2" : "md:grid-cols-2"}`}>
      {items.map((q) => {
        const p = terrainParams(q.indicators, q.classifications, q.score);
        const pts: string[] = [];
        const n = 40;
        for (let k = 0; k <= n; k++) {
          const t = k / n;
          const base = H - 24;
          const amp = 30 + p.elevation * 80;
          const tilt = (t - 0.5) * p.slope * amp;
          const peak = Math.exp(-((t - 0.6) ** 2) / 0.03) * amp * p.prominence;
          const wave = Math.sin(t * Math.PI * 1.4 + q.symbol.length) * amp * 0.25;
          const rough = Math.sin(t * 47 + q.symbol.charCodeAt(0)) * p.roughness * 9;
          pts.push(`${(t * W).toFixed(1)},${(base - amp * 0.2 - tilt - peak - wave - rough).toFixed(1)}`);
        }
        return (
          <figure key={q.symbol} className="rounded-3xl bg-surface p-5">
            <div className="flex items-baseline justify-between">
              <figcaption className="font-mono font-medium">{q.symbol}</figcaption>
              <span className="font-serif text-[26px] leading-none">{q.score.total}</span>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full h-auto" role="img" aria-label={`Terrain profile for ${q.symbol}`}>
              <polyline points={`0,${H} ${pts.join(" ")} ${W},${H}`} fill="#b9c0a5" fillOpacity="0.7" stroke="#171714" strokeOpacity="0.25" strokeWidth="1" />
              {Array.from({ length: Math.round(p.risk * 3) }, (_, i) => <circle key={i} cx={80 + i * 170} cy={H - 18} r="3" fill="#c57161" />)}
            </svg>
            <p className="text-[11px] text-muted-2">elevation {Math.round(p.elevation * 100)} · slope {p.slope >= 0 ? "rising" : "falling"} · roughness {Math.round(p.roughness * 100)}</p>
          </figure>
        );
      })}
    </div>
  );
}
