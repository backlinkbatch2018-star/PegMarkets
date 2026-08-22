import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeSymbol } from "@/lib/analysis/service";
import { normalizeSymbol } from "@/lib/market-data/symbols";
import { createShare } from "@/lib/share/store";
import { getSubject } from "@/lib/usage/subject";
import { throttle } from "@/lib/usage/limiter";
import { site } from "@/config/site";

/** Market data + AI can exceed the default serverless timeout. */
export const maxDuration = 60;

export const runtime = "nodejs";

const Body = z.object({ symbol: z.string().min(1).max(8), horizon: z.enum(["momentum", "swing", "position"]).default("swing") });

export async function POST(req: Request) {
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const symbol = normalizeSymbol(body.symbol);
  if (!symbol) return NextResponse.json({ error: "Invalid symbol" }, { status: 400 });
  const subject = await getSubject();
  if (!throttle(`share:${subject.key}`, 20, 60_000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  try {
    // Reuses the cached analysis for this symbol; does not consume a free read.
    const analysis = await analyzeSymbol(symbol, body.horizon);
    const id = await createShare(analysis);
    return NextResponse.json({ id, url: `${site.url}/s/${id}` });
  } catch {
    return NextResponse.json({ error: "Could not create share link" }, { status: 500 });
  }
}
