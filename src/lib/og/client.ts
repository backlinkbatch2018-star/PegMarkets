import "server-only";
import { OG_MARK } from "./mark";
import { site } from "@/config/site";

export interface ShareCardData { symbol: string; name: string; score: number; band: string; regime: string | null; trend: string; momentum: string; rs: string; risk: string; asOf: string }

const DEFAULT_OG_URL = "https://pegmarkets-og.backlinkbatch2018.workers.dev";

async function rendererUrl(): Promise<string> {
  if (process.env.OG_WORKER_URL) return process.env.OG_WORKER_URL;
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    const v = (env as Record<string, unknown>).OG_WORKER_URL;
    if (typeof v === "string" && v) return v;
  } catch { /* not on Cloudflare */ }
  return DEFAULT_OG_URL;
}

/**
 * Renders a PNG via the dedicated OG worker (service binding `OG` on Cloudflare,
 * `OG_WORKER_URL` for local development). Returns null when unavailable.
 */
export async function renderOg(payload: { kind: "share" | "home" | "hero"; data?: ShareCardData; width?: number; height?: number }): Promise<Response | null> {
  const body = JSON.stringify({ ...payload, mark: OG_MARK });
  const init: RequestInit = { method: "POST", headers: { "Content-Type": "application/json" }, body };
  try {
    // Plain HTTPS call on purpose: a service-binding invocation shares the caller's CPU budget,
    // which is too small on the free plan for a raster render. A URL gives the renderer its own budget.
    const url = await rendererUrl();
    let res = await fetch(url, init);
    if (!res.ok) res = await fetch(url, init); // a cold renderer isolate can miss its CPU budget once
    if (!res.ok) { console.warn("[og] renderer responded", res.status); return null; }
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
