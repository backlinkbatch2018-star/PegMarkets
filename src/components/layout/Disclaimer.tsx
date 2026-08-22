import { disclaimer } from "@/config/site";

export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <p className={`text-muted ${compact ? "text-[12px] max-w-2xl leading-relaxed" : "text-[13px] max-w-3xl leading-relaxed"}`}>{disclaimer}</p>
  );
}
