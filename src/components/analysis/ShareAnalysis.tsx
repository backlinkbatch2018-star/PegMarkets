"use client";
import { useState } from "react";
import { Check, Link2, ImageDown, Share2 } from "lucide-react";

export function ShareAnalysis({ analysisKey, symbol, horizon }: { analysisKey: string; symbol: string; horizon: string }) {
  const [state, setState] = useState<"idle" | "loading" | "copied" | "error">("idle");
  const [url, setUrl] = useState<string | null>(null);

  async function share() {
    if (url) { await copy(url); return; }
    setState("loading");
    try {
      const res = await fetch("/api/share", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: analysisKey, symbol, horizon }) });
      const j = await res.json();
      if (!res.ok || !j.url) throw new Error(j.error ?? "Share failed");
      setUrl(j.url);
      await copy(j.url);
    } catch {
      setState("error");
    }
  }
  async function copy(u: string) {
    try {
      if (navigator.share) { await navigator.share({ title: `${symbol} · PEG Markets`, url: u }); setState("idle"); return; }
      await navigator.clipboard.writeText(u);
      setState("copied");
      setTimeout(() => setState("idle"), 2200);
    } catch { setState("copied"); setTimeout(() => setState("idle"), 2200); }
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button onClick={share} disabled={state === "loading"} className="btn btn-secondary btn-sm">
        {state === "copied" ? <Check size={15} /> : state === "loading" ? <Share2 size={15} className="animate-pulse" /> : <Link2 size={15} />}
        {state === "copied" ? "Link copied" : state === "loading" ? "Creating link" : url ? "Copy share link" : "Share"}
      </button>
      {url && (
        <a href={`${url.replace(/\/s\//, "/s/")}/image`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><ImageDown size={15} /> Share image</a>
      )}
      {state === "error" && <span className="text-[12px] text-coral">Could not create a share link.</span>}
    </div>
  );
}
