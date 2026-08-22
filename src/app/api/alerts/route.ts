import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { normalizeSymbol } from "@/lib/market-data/symbols";
import { createAlert, deleteAlert } from "@/lib/account/service";
import { getSubject } from "@/lib/usage/subject";

export const runtime = "nodejs";
const Create = z.object({ symbol: z.string().min(1).max(8), type: z.enum(["score_enters_strong", "score_below_mixed", "price_crosses_50d", "rs_changes", "regime_changes"]) });
const Remove = z.object({ id: z.string().min(6).max(24) });

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const subject = await getSubject();
  if (subject.plan === "free") return NextResponse.json({ error: "Alerts are a Pro feature" }, { status: 402 });
  try {
    const body = Create.parse(await req.json());
    const symbol = normalizeSymbol(body.symbol);
    if (!symbol) throw new Error();
    const id = await createAlert(userId, symbol, body.type);
    if (!id) return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    return NextResponse.json({ id });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  try {
    const { id } = Remove.parse(await req.json());
    await deleteAlert(userId, id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
