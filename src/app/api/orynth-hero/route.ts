import { renderOg, ogFallback } from "@/lib/og/client";
export const runtime = "nodejs";
export async function GET() {
  return (await renderOg({ kind: "hero", width: 1200, height: 675 })) ?? ogFallback();
}
