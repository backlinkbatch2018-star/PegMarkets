/**
 * Market Terrain — a stylized topographic visualization built from calculated
 * dimensions. Elevation ← trend, slope direction ← momentum, roughness ←
 * volatility, peak prominence ← relative strength, markers ← risk.
 * This is a representation of computed values, not a predictive model.
 */
import type { Indicators, Classifications, PegScore } from "@/lib/quant/types";

const W = 960, H = 380;

/** Deterministic PRNG so the same inputs always draw the same terrain. */
function mulberry(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export interface TerrainParams {
  elevation: number;   // 0-1 trend strength
  slope: number;       // -1..1 momentum direction
  roughness: number;   // 0-1 volatility
  prominence: number;  // 0-1 relative strength
  risk: number;        // 0-1
}

export function terrainParams(i: Indicators, c: Classifications, score: PegScore): TerrainParams {
  const trend = score.components.find((x) => x.key === "trend")?.score ?? 50;
  const roc = i.roc20 ?? 0;
  const rs = i.rsVsSpy60 ?? 0;
  const atr = i.atrPct ?? 2.5;
  const riskMap: Record<Classifications["risk"], number> = { Low: 0.1, Moderate: 0.35, Elevated: 0.65, High: 0.95 };
  return {
    elevation: clamp01(trend / 100),
    slope: Math.max(-1, Math.min(1, roc / 12)),
    roughness: clamp01((atr - 1) / 5),
    prominence: clamp01(0.5 + rs / 30),
    risk: riskMap[c.risk],
  };
}

function ridge(p: TerrainParams, layer: number, layers: number, rnd: () => number): string {
  const depth = layer / (layers - 1); // 0 back, 1 front
  const base = H - 40 - depth * 70;
  const amp = 40 + p.elevation * 110 * (0.5 + depth * 0.5);
  const points: [number, number][] = [];
  const n = 48;
  const phase = rnd() * Math.PI * 2;
  for (let k = 0; k <= n; k++) {
    const x = (k / n) * W;
    const t = k / n;
    const tilt = (t - 0.5) * p.slope * amp * 1.2;
    const broad = Math.sin(t * Math.PI * (1.2 + depth * 0.6) + phase) * amp * 0.55;
    const peak = Math.exp(-((t - (0.55 + p.slope * 0.15)) ** 2) / 0.02) * amp * p.prominence * 1.1;
    const noise = (rnd() - 0.5) * p.roughness * amp * 0.45 + (rnd() - 0.5) * 4;
    const y = base - (amp * 0.25 + broad + peak + tilt + noise) * (0.55 + depth * 0.45);
    points.push([x, Math.max(30, y)]);
  }
  let d = `M0 ${H} L${points[0][0]} ${points[0][1]}`;
  for (let k = 1; k < points.length; k++) {
    const [x0, y0] = points[k - 1], [x1, y1] = points[k];
    const cx = (x0 + x1) / 2;
    d += ` C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`;
  }
  d += ` L${W} ${H} Z`;
  return d;
}

export function MarketTerrain({ params, symbol, animate = true, legend = true, className = "", frameClassName = "", dark = false }: { params: TerrainParams; symbol: string; animate?: boolean; legend?: boolean; className?: string; frameClassName?: string; dark?: boolean }) {
  const rnd = mulberry(hash(symbol));
  const layers = 5;
  const ridges = Array.from({ length: layers }, (_, l) => ridge(params, l, layers, rnd));
  const ink = dark ? "#f5f1e8" : "#171714";
  const fills = dark
    ? ["#22231e", "#2b2c26", "#363830", "#444739", "#575b48"]
    : ["#e9e4d8", "#dfd9ca", "#cfd2bf", "#b9c0a5", "#9ca58a"];
  const contourCount = 6;
  const riskMarkers = Math.round(params.risk * 4);
  const markerRnd = mulberry(hash(symbol + "risk"));
  const id = `t-${hash(symbol).toString(16)}`;
  return (
    <figure className={`relative ${className}`}>
      <div className={frameClassName}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label={`Market terrain for ${symbol}: elevation ${Math.round(params.elevation * 100)}%, slope ${params.slope > 0 ? "rising" : "falling"}, roughness ${Math.round(params.roughness * 100)}%`}>
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={dark ? "#161714" : "#f8f5ee"} />
            <stop offset="1" stopColor={dark ? "#1f201b" : "#ece7dc"} />
          </linearGradient>
          <linearGradient id={`${id}-glow`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c6a773" stopOpacity="0" />
            <stop offset="0.5" stopColor="#c6a773" stopOpacity={dark ? 0.25 : 0.35} />
            <stop offset="1" stopColor="#c6a773" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#${id}-sky)`} />
        {/* contour lines in the sky represent the trend averages' stacking */}
        {Array.from({ length: contourCount }, (_, k) => {
          const y = 40 + k * 22 - params.elevation * 18;
          return <path key={k} d={`M0 ${y} C ${W * 0.3} ${y - 10 - k * 2 * params.slope} ${W * 0.6} ${y + 12 + k * params.slope * 3} ${W} ${y - 6}`} stroke={ink} strokeOpacity={0.08 + k * 0.01} fill="none" strokeWidth={1} />;
        })}
        {/* momentum light band */}
        <rect x={W * (0.3 + params.slope * 0.2)} y={0} width={W * 0.4} height={H} fill={`url(#${id}-glow)`} />
        {ridges.map((d, k) => (
          <path
            key={k}
            d={d}
            fill={fills[k]}
            stroke={ink}
            strokeOpacity={dark ? 0.18 : 0.12}
            strokeWidth={1}
            pathLength={1}
            style={animate ? { strokeDasharray: 1, strokeDashoffset: 1, animation: `peg-draw 1.6s var(--ease-out-expo) ${k * 0.12}s forwards` } : undefined}
          />
        ))}
        {/* risk markers */}
        {Array.from({ length: riskMarkers }, (_, k) => {
          const x = 120 + markerRnd() * (W - 240);
          const y = H - 70 - markerRnd() * 90;
          return (
            <g key={k} transform={`translate(${x} ${y})`}>
              <circle r={9} fill="#c57161" fillOpacity={0.18} />
              <circle r={3.2} fill="#c57161" />
            </g>
          );
        })}
        {/* focal peg */}
        <g transform={`translate(${W * (0.55 + params.slope * 0.15)} ${H - 120 - params.elevation * 140 * params.prominence})`}>
          <circle r={14} fill={ink} fillOpacity={0.08} />
          <circle r={5} fill={ink} />
        </g>
      </svg>
      </div>
      {legend && (
        <figcaption className={`mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[11.5px] ${dark ? "text-cream/60" : "text-muted"}`}>
          <span><b className={`font-medium ${dark ? "text-cream" : "text-ink"}`}>Elevation</b> trend structure</span>
          <span><b className={`font-medium ${dark ? "text-cream" : "text-ink"}`}>Slope</b> 20D momentum</span>
          <span><b className={`font-medium ${dark ? "text-cream" : "text-ink"}`}>Roughness</b> ATR volatility</span>
          <span><b className={`font-medium ${dark ? "text-cream" : "text-ink"}`}>Peak</b> relative strength vs SPY</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-coral" /> risk markers</span>
        </figcaption>
      )}
    </figure>
  );
}
