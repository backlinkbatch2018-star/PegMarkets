import { ogRedirect } from "@/lib/og/client";
export const runtime = "nodejs";
export async function GET() {
  return ogRedirect({ kind: "hero", width: 1200, height: 675 });
}
