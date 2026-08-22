"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Scroll reveal that is visible by default (SSR, no-JS, reduced motion) and
 * only hides-then-animates elements that are below the fold when mounted.
 */
export function Reveal({ children, delay = 0, className = "", id, y = 18 }: { children: React.ReactNode; delay?: number; className?: string; id?: string; y?: number; once?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"static" | "hidden" | "shown">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) return; // already in view: no animation
    setState("hidden");
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setState("shown"); io.disconnect(); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    io.observe(el);
    const check = () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) { setState("shown"); io.disconnect(); window.removeEventListener("scroll", check); }
    };
    window.addEventListener("scroll", check, { passive: true });
    const safety = setTimeout(check, 4000);
    return () => { io.disconnect(); window.removeEventListener("scroll", check); clearTimeout(safety); };
  }, []);

  const style: React.CSSProperties =
    state === "static" ? {} : state === "hidden"
      ? { opacity: 0, transform: `translateY(${y}px)` }
      : { opacity: 1, transform: "translateY(0)", transition: `opacity 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}s` };
  return <div ref={ref} id={id} className={className} style={style}>{children}</div>;
}
