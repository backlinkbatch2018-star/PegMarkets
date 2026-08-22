import "server-only";
import { OG_MARK } from "./mark";
import { site } from "@/config/site";

export interface ShareCardData { symbol: string; name: string; score: number; band: string; regime: string | null; trend: string; momentum: string; rs: string; risk: string; asOf: string }

type OgBinding = { fetch: (req: Request) => Promise<Response> };

async function binding(): Promise<OgBinding | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    return ((env as Record<string, unknown>).OG as OgBinding | undefined) ?? null;
  } catch {
    return null;
  }
}

/**
 * Renders a PNG via the dedicated OG worker (service binding `OG` on Cloudflare,
 * `OG_WORKER_URL` for local development). Returns null when unavailable.
 */
export async function renderOg(payload: { kind: "share" | "home" | "hero"; data?: ShareCardData; width?: number; height?: number }): Promise<Response | null> {
  const body = JSON.stringify({ ...payload, mark: OG_MARK });
  const init: RequestInit = { method: "POST", headers: { "Content-Type": "application/json" }, body };
  try {
    // Prefer a plain HTTPS call: a service-binding invocation shares the caller's CPU budget,
    // which is too small on the free plan for a raster render. The URL gives the renderer its own budget.
    const url = process.env.OG_WORKER_URL;
    const b = url ? null : await binding();
    const call = () => (url ? fetch(url, init) : b ? b.fetch(new Request("https://og.internal/render", init)) : Promise.resolve(null));
    let res = await call();
    if (res && !res.ok) res = await call(); // a cold renderer isolate can miss its CPU budget once; the retry hits a warm one
    if (!res || !res.ok) return null;
    return new Response(res.body, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
  } catch (err) {
    console.warn("[og] render failed:", err instanceof Error ? err.message : err);
    return null;
  }
}

/** Fallback: redirect to the static brand image so og:image is never broken. */
export function ogFallback(): Response {
  return Response.redirect(`${site.url}/brand/og-fallback.png`, 302);
}
