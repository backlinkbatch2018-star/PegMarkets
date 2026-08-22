import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { normalizeSymbol } from "@/lib/market-data/symbols";
import { addToWatchlist, removeFromWatchlist } from "@/lib/account/service";
import { getSubject } from "@/lib/usage/subject";

export const runtime = "nodejs";
const Body = z.object({ symbol: z.string().min(1).max(8) });

async function parse(req: Request) {
  const { userId } = await auth();
  if (!userId) return { error: NextResponse.json({ error: "Sign in required" }, { status: 401 }) };
  try {
    const symbol = normalizeSymbol(Body.parse(await req.json()).symbol);
    if (!symbol) throw new Error();
    return { userId, symbol };
  } catch {
    return { error: NextResponse.json({ error: "Invalid symbol" }, { status: 400 }) };
  }
}

export async function POST(req: Request) {
  const p = await parse(req);
  if ("error" in p) return p.error;
  const subject = await getSubject();
  const max = subject.plan === "desk" ? 50 : subject.plan === "pro" ? 25 : 10;
  try {
    const r = await addToWatchlist(p.userId, p.symbol, max);
    return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: r.reason }, { status: 409 });
  } catch {
    return NextResponse.json({ error: "Could not update watchlist" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const p = await parse(req);
  if ("error" in p) return p.error;
  try {
    await removeFromWatchlist(p.userId, p.symbol);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not update watchlist" }, { status: 500 });
  }
}
