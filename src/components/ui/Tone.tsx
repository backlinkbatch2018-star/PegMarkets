export type Tone = "positive" | "neutral" | "negative" | "muted";

export const toneText: Record<Tone, string> = {
  positive: "text-forest",
  neutral: "text-gold",
  negative: "text-coral",
  muted: "text-muted-2",
};
export const toneDot: Record<Tone, string> = {
  positive: "bg-moss",
  neutral: "bg-gold",
  negative: "bg-coral",
  muted: "bg-surface-3",
};

export function labelTone(label: string): Tone {
  const l = label.toLowerCase();
  if (/strong|constructive|accelerating|positive|leading|outperforming|low|confirming|orderly|compressed|risk on|exceptional|above|at highs|near highs/.test(l)) return "positive";
  if (/neutral|flat|in line|moderate|normal|mixed|expanding|extended|pulled back|overbought|light/.test(l)) return "neutral";
  if (/weak|broken|fading|negative|lagging|elevated|high|heavy|disorderly|defensive|below|oversold|far from/.test(l)) return "negative";
  return "muted";
}

export function ToneDot({ tone, className = "" }: { tone: Tone; className?: string }) {
  return <span className={`inline-block h-1.5 w-1.5 rounded-full ${toneDot[tone]} ${className}`} />;
}
