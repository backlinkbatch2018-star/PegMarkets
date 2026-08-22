import "server-only";

export interface ShareCardData { symbol: string; name: string; score: number; band: string; regime: string | null; trend: string; momentum: string; rs: string; risk: string; asOf: string }

const DEFAULT_OG_URL = "https://pegmarkets-og.backlinkbatch2018.workers.dev";

/** Base URL of the standalone OG renderer worker (`workers/og`). */
export function rendererBase(): string {
  return (process.env.OG_WORKER_URL || DEFAULT_OG_URL).replace(/\/$/, "");
}

/**
 * Builds a direct GET URL to the OG renderer. Crawlers and browsers call the
 * renderer themselves, so each render gets its own Workers CPU budget instead
 * of sharing the app worker's.
 */
export function ogUrl(payload: { kind: "share" | "home" | "hero"; data?: ShareCardData; width?: number; height?: number }): string {
  const q = new URLSearchParams({ kind: payload.kind, w: String(payload.width ?? 1200), h: String(payload.height ?? 630) });
  if (payload.data) for (const [k, v] of Object.entries(payload.data)) if (v !== null && v !== undefined) q.set(k, String(v));
  return `${rendererBase()}/?${q.toString()}`;
}

/** Route-handler helper: redirect to the renderer. */
export function ogRedirect(payload: Parameters<typeof ogUrl>[0]): Response {
  return Response.redirect(ogUrl(payload), 302);
}
