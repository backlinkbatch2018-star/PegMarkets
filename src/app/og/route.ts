import { ogRedirect } from "@/lib/og/client";
export const runtime = "nodejs";
export async function GET() {
  return ogRedirect({ kind: "home", width: 1200, height: 630 });
}
