import { renderOg, ogFallback } from "@/lib/og/client";
export const runtime = "nodejs";
export async function GET() {
  return (await renderOg({ kind: "home", width: 1200, height: 630 })) ?? ogFallback();
}
