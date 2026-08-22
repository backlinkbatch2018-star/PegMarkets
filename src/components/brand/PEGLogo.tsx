import Image from "next/image";
import Link from "next/link";

/**
 * PEG mark: contour arcs converging on a single focal point — a market
 * coordinate pinned on the terrain. Raster mark generated for the brand;
 * ink and cream variants for light/dark surfaces.
 */
export function PEGMark({ size = 24, className = "", tone = "ink" }: { size?: number; className?: string; tone?: "ink" | "cream" }) {
  const src = tone === "cream" ? (size > 48 ? "/brand/logo-mark-cream.png" : "/brand/logo-mark-cream-96.png") : size > 48 ? "/brand/logo-mark.png" : "/brand/logo-mark-96.png";
  return <Image src={`${src}?v=2`} alt="" width={size} height={size} className={className} unoptimized priority />;
}

export function PEGLogo({ variant = "full", size = 26, className = "", href = "/", tone = "ink" }: { variant?: "full" | "short" | "icon"; size?: number; className?: string; href?: string | null; tone?: "ink" | "cream" }) {
  const color = tone === "cream" ? "#fbf9f4" : "#171714";
  const inner = (
    <span className={`inline-flex items-center gap-2.5 ${className}`} style={{ color }}>
      <PEGMark size={size} tone={tone} />
      {variant !== "icon" && (
        <span className="font-sans font-semibold tracking-[0.08em] text-[15px] leading-none">
          PEG{variant === "full" && <span className="font-normal tracking-[0.02em] text-[15px] opacity-80"> Markets</span>}
        </span>
      )}
    </span>
  );
  if (!href) return inner;
  return <Link href={href} aria-label="PEG Markets home" className="inline-flex">{inner}</Link>;
}
