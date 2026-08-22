/**
 * PEG Markets OG renderer — a standalone Worker so the satori/resvg wasm does not
 * count toward the main app worker's size limit. Called via service binding with
 * POST JSON { kind: "share" | "home" | "hero", data?, width?, height? }.
 */
import { ImageResponse } from "workers-og";
import { FONT_SANS, FONT_SANS_BOLD, FONT_SERIF, FONT_SERIF_ITALIC, OG_MARK } from "./embedded";

const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
let fonts: { name: string; data: ArrayBuffer; weight: 400 | 600; style: "normal" | "italic" }[] | null = null;
const getFonts = () => (fonts ??= [
  { name: "Serif", data: b64(FONT_SERIF), weight: 400, style: "normal" },
  { name: "Serif", data: b64(FONT_SERIF_ITALIC), weight: 400, style: "italic" },
  { name: "Sans", data: b64(FONT_SANS), weight: 400, style: "normal" },
  { name: "Sans", data: b64(FONT_SANS_BOLD), weight: 600, style: "normal" },
]);

interface ShareData { symbol: string; name: string; score: number; band: string; regime: string | null; trend: string; momentum: string; rs: string; risk: string; asOf: string; mark: string }
/** Cheap vector terrain: a few contour paths + a soft ridge. */
function contours(w: number, h: number) {
  const lines = [0, 1, 2, 3, 4].map((k) => `<path d="M0 ${h * 0.62 + k * 26} C ${w * 0.25} ${h * 0.58 + k * 22}, ${w * 0.45} ${h * 0.7 + k * 24}, ${w * 0.7} ${h * 0.6 + k * 20} S ${w * 0.92} ${h * 0.66 + k * 22}, ${w} ${h * 0.57 + k * 18}" fill="none" stroke="#171714" stroke-opacity="0.10" stroke-width="1"/>`).join("");
  const ridge = `<path d="M0 ${h} L0 ${h * 0.82} C ${w * 0.2} ${h * 0.74}, ${w * 0.35} ${h * 0.9}, ${w * 0.55} ${h * 0.8} S ${w * 0.85} ${h * 0.72}, ${w} ${h * 0.84} L${w} ${h} Z" fill="#b9c0a5" fill-opacity="0.35"/>`;
  return `<div style="position:absolute;top:0;left:0;width:${w}px;height:${h}px;display:flex"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${ridge}${lines}</svg></div>`;
}
const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string));
const arrow = (l: string) => /strong|accelerating|positive|leading|outperforming|constructive|low/i.test(l) ? "↑" : /weak|broken|fading|negative|lagging|high|elevated/i.test(l) ? "↓" : "→";

function shareHtml(d: ShareData, w: number, h: number) {
  const dims = [["TREND", d.trend], ["MOMENTUM", d.momentum], ["RELATIVE STRENGTH", d.rs], ["RISK", d.risk]];
  return `<div style="width:${w}px;height:${h}px;display:flex;background:#f5f1e8;color:#171714;font-family:Sans;position:relative;overflow:hidden">
  <div style="position:absolute;top:0;left:0;width:${w}px;height:${h}px;display:flex;background-image:linear-gradient(180deg, #f7f3ea 0%, #ece7dc 100%)"></div>
  ${contours(w, h)}
  <div style="position:relative;display:flex;flex-direction:column;justify-content:space-between;padding:56px 64px;width:100%">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div style="display:flex;align-items:center;gap:12px"><img src="${d.mark}" width="30" height="30"/><span style="font-size:20px;font-weight:600;letter-spacing:2px">PEG</span></div>
      <span style="font-size:14px;letter-spacing:3px;color:#68655e">AI MARKET INTELLIGENCE</span>
    </div>
    <div style="display:flex;align-items:flex-end;gap:56px">
      <div style="display:flex;flex-direction:column">
        <span style="font-size:15px;letter-spacing:3px;color:#68655e">PEG SCORE</span>
        <div style="display:flex;align-items:flex-end;gap:14px"><span style="font-family:Serif;font-size:200px;line-height:0.85;letter-spacing:-8px">${d.score}</span><span style="font-size:20px;color:#68655e;margin-bottom:14px">/ 100</span></div>
        <span style="margin-top:14px;font-size:16px;letter-spacing:4px;color:#687359;font-weight:600">${esc(d.band)}</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px">
        <span style="font-size:64px;font-weight:600;letter-spacing:-2px;line-height:1">${esc(d.symbol)}</span>
        <span style="font-size:20px;color:#68655e">${esc(d.name)}</span>
        ${d.regime ? `<span style="margin-top:8px;font-size:14px;letter-spacing:3px;color:#68655e">MARKET REGIME · ${esc(d.regime)}</span>` : ""}
        <div style="display:flex;gap:28px;margin-top:22px">${dims.map(([l, v]) => `<div style="display:flex;flex-direction:column"><span style="font-size:11px;letter-spacing:2.5px;color:#8f8b82">${l}</span><span style="font-size:22px;margin-top:4px;display:flex;gap:6px"><span style="color:#687359">${arrow(v)}</span>${esc(v)}</span></div>`).join("")}</div>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:flex-end">
      <span style="font-family:Serif;font-size:30px;line-height:1.05">Pinpoint the setup.\u00a0<span style="font-style:italic">Read the market.</span></span>
      <span style="font-size:13px;color:#171714;background:rgba(245,241,232,0.8);padding:6px 12px;border-radius:999px">${esc(d.asOf)} · pegmarkets.com · not investment advice</span>
    </div>
  </div></div>`;
}

function brandHtml(kind: "home" | "hero", w: number, h: number, mark: string) {
  const hero = kind === "hero";
  return `<div style="width:${w}px;height:${h}px;display:flex;position:relative;background:#f5f1e8;color:#171714;font-family:Sans;overflow:hidden">
  <div style="position:absolute;top:0;left:0;width:${w}px;height:${h}px;display:flex;background-image:linear-gradient(180deg, #f7f3ea 0%, #ece7dc 100%)"></div>
  ${contours(w, h)}
  <div style="position:relative;display:flex;flex-direction:column;justify-content:space-between;padding:${hero ? "60px 72px" : "56px 72px"};width:100%">
    <div style="display:flex;align-items:center;gap:14px"><img src="${mark}" width="${hero ? 40 : 34}" height="${hero ? 40 : 34}"/><span style="font-size:${hero ? 26 : 22}px;font-weight:600;letter-spacing:3px">PEG</span></div>
    <div style="display:flex;flex-direction:column">${hero ? "" : `<span style="font-size:14px;letter-spacing:4px;color:#68655e;margin-bottom:18px">AI MARKET INTELLIGENCE</span>`}<span style="font-family:Serif;font-size:${hero ? 112 : 104}px;line-height:1;letter-spacing:-2px">Pinpoint the setup.</span><span style="font-family:Serif;font-style:italic;font-size:${hero ? 112 : 104}px;line-height:1;letter-spacing:-2px">Read the market.</span></div>
    ${hero ? `<span style="font-size:14px;letter-spacing:5px;color:#171714;background:rgba(245,241,232,0.85);padding:10px 18px;border-radius:999px;align-self:flex-start">AI MARKET INTELLIGENCE</span>` : `<span style="font-size:16px;color:#68655e">pegmarkets.com</span>`}
  </div></div>`;
}

export default {
  async fetch(req: Request): Promise<Response> {
    let body: { kind: string; data?: ShareData; width?: number; height?: number; mark?: string };
    if (req.method === "GET") {
      // GET form: /?kind=share&symbol=NVDA&name=...&score=68&band=STRONG&regime=RISK%20ON&trend=..&momentum=..&rs=..&risk=..&asOf=..&w=1200&h=630
      const q = new URL(req.url).searchParams;
      const kind = q.get("kind") ?? "";
      if (!["share", "home", "hero"].includes(kind)) return new Response("PEG OG renderer", { status: 200 });
      const g = (k: string, max = 80) => (q.get(k) ?? "").slice(0, max);
      body = { kind, width: Number(q.get("w") ?? 1200), height: Number(q.get("h") ?? 630), mark: OG_MARK };
      if (kind === "share") body.data = { symbol: g("symbol", 10).toUpperCase(), name: g("name"), score: Math.max(0, Math.min(100, Number(g("score", 3)) || 0)), band: g("band", 20), regime: g("regime", 20) || null, trend: g("trend", 20), momentum: g("momentum", 20), rs: g("rs", 20), risk: g("risk", 20), asOf: g("asOf", 30), mark: OG_MARK };
    } else if (req.method === "POST") {
      try { body = await req.json(); } catch { return new Response("Bad request", { status: 400 }); }
    } else return new Response("Method not allowed", { status: 405 });
    const w = Math.min(2000, Math.max(400, body.width ?? 1200)), h = Math.min(2000, Math.max(300, body.height ?? 675));
    const mark = body.mark ?? body.data?.mark ?? OG_MARK;
    const html = body.kind === "share" && body.data ? shareHtml({ ...body.data, mark }, w, h) : brandHtml(body.kind === "hero" ? "hero" : "home", w, h, mark);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(html));
    const key = new Request(`https://og.pegmarkets.com/r/${[...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("")}`);
    const cache = (caches as unknown as { default: Cache }).default;
    const hit = await cache.match(key);
    if (hit) return hit;
    const res = new ImageResponse(html, { width: w, height: h, fonts: getFonts(), headers: { "Cache-Control": "public, max-age=604800" } });
    const copy = res.clone();
    await cache.put(key, copy);
    return res;
  },
};
