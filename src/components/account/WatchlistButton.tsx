"use client";
import { useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck } from "lucide-react";

export function WatchlistButton({ symbol, signedIn, initial }: { symbol: string; signedIn: boolean; initial: boolean | null }) {
  const [on, setOn] = useState(!!initial);
  const [busy, setBusy] = useState(false);
  if (!signedIn) return <Link href={`/sign-in?redirect_url=/analyze/${symbol}`} className="btn btn-ghost btn-sm"><Bookmark size={15} /> Watch</Link>;
  if (initial === null) return null; // database not configured
  async function toggle() {
    setBusy(true);
    const next = !on;
    setOn(next);
    const r = await fetch("/api/watchlist", { method: next ? "POST" : "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ symbol }) });
    if (!r.ok) setOn(!next);
    setBusy(false);
  }
  return (
    <button onClick={toggle} disabled={busy} className="btn btn-ghost btn-sm">
      {on ? <BookmarkCheck size={15} className="text-forest" /> : <Bookmark size={15} />}{on ? "Watching" : "Watch"}
    </button>
  );
}
