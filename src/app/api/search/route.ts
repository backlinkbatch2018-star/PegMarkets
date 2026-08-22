import { NextResponse } from "next/server";
import { getMarketData } from "@/lib/market-data";
import { throttle } from "@/lib/usage/limiter";
import { getAnonId } from "@/lib/usage/anon";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 32);
  if (!q || !/^[A-Za-z0-9 .&'-]+$/.test(q)) return NextResponse.json({ results: [] });
  const key = (await getAnonId()) ?? "unknown";
  if (!throttle(`search:${key}`, 60, 60_000)) return NextResponse.json({ results: [] }, { status: 429 });
  const results = await getMarketData().searchSymbols(q);
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, max-age=300" } });
}
