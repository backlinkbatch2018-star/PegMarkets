import type { Maybe } from "./indicators";

export type Horizon = "momentum" | "swing" | "position";

export interface Indicators {
  price: Maybe;
  dailyChangePct: Maybe;
  sma20: Maybe;
  sma50: Maybe;
  sma200: Maybe;
  distSma20Pct: Maybe;
  distSma50Pct: Maybe;
  distSma200Pct: Maybe;
  roc5: Maybe;
  roc20: Maybe;
  roc60: Maybe;
  rsi14: Maybe;
  atr14: Maybe;
  atrPct: Maybe;
  avgVolume20: Maybe;
  relativeVolume: Maybe;
  volatility20: Maybe;
  high20: Maybe;
  low20: Maybe;
  high52w: Maybe;
  low52w: Maybe;
  distFrom52wHighPct: Maybe;
  distFrom52wLowPct: Maybe;
  rsVsSpy20: Maybe;
  rsVsSpy60: Maybe;
  rsVsQqq20: Maybe;
  rsVsQqq60: Maybe;
  maxDrawdown60: Maybe;
  trendPersistence: Maybe;
  momentumAcceleration: Maybe;
  barsAvailable: number;
}

export type TrendLabel = "Strong" | "Constructive" | "Neutral" | "Weakening" | "Broken";
export type MomentumLabel = "Accelerating" | "Positive" | "Flat" | "Fading" | "Negative";
export type RSLabel = "Leading" | "Outperforming" | "In line" | "Lagging" | "Weak";
export type RiskLabel = "Low" | "Moderate" | "Elevated" | "High";
export type VolumeLabel = "Confirming" | "Normal" | "Light" | "Heavy";
export type VolatilityLabel = "Compressed" | "Orderly" | "Expanding" | "Disorderly";
export type RegimeLabel = "RISK ON" | "CONSTRUCTIVE" | "MIXED" | "DEFENSIVE";
export type ScoreBand = "EXCEPTIONAL" | "STRONG" | "CONSTRUCTIVE" | "MIXED" | "WEAKENING" | "DEFENSIVE";

export interface Classifications {
  trend: TrendLabel;
  momentum: MomentumLabel;
  relativeStrength: RSLabel;
  risk: RiskLabel;
  volume: VolumeLabel;
  volatility: VolatilityLabel;
}

export interface ScoreComponent {
  key: "trend" | "momentum" | "relativeStrength" | "volume" | "volatility" | "regime";
  label: string;
  weight: number;
  /** 0-100 sub-score. */
  score: number;
  /** weight × score contribution to total. */
  contribution: number;
  note: string;
}

export interface PegScore {
  total: number;
  band: ScoreBand;
  components: ScoreComponent[];
}

export interface RegimeIndexRead {
  symbol: string;
  price: Maybe;
  dailyChangePct: Maybe;
  aboveSma20: boolean | null;
  aboveSma50: boolean | null;
  aboveSma200: boolean | null;
  roc5: Maybe;
  roc20: Maybe;
  roc60: Maybe;
  volatility20: Maybe;
  distSma50Pct: Maybe;
  /** 0-100 local health score for this index. */
  score: number;
}

export interface MarketRegime {
  label: RegimeLabel;
  score: number;
  reasons: string[];
  indices: RegimeIndexRead[];
  alignment: "Aligned" | "Mostly aligned" | "Diverging";
  momentumState: "Rising" | "Flat" | "Falling";
  volatilityState: "Calm" | "Normal" | "Elevated";
  asOf: number;
}

export interface SignalRow {
  key: string;
  label: string;
  value: Maybe;
  format: "pct" | "pctabs" | "price" | "ratio" | "number" | "pctpts";
  classification: string;
  tone: "positive" | "neutral" | "negative" | "muted";
  kind: "Calculated" | "Classified";
}
