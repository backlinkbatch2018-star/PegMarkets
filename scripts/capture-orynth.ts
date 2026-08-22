/**
 * Captures Orynth listing screenshots from the running app using Playwright.
 *
 *   BASE_URL=http://localhost:3000 npx tsx scripts/capture-orynth.ts
 *
 * Requires: npm i -D playwright && npx playwright install chromium
 * Output: orynth-assets/01-home.png … 05-compare.png (1200×675, mobile 390×844 composited)
 */
import { mkdirSync } from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = path.join(process.cwd(), "orynth-assets");
mkdirSync(OUT, { recursive: true });

async function main() {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const shots: { name: string; url: string; width: number; height: number; scrollTo?: string; mobile?: boolean }[] = [
    { name: "01-home", url: "/", width: 1200, height: 675 },
    { name: "02-analysis", url: "/analyze/NVDA", width: 1200, height: 675, scrollTo: "article" },
    { name: "03-mobile", url: "/analyze/NVDA", width: 390, height: 844, mobile: true },
    { name: "04-market-pulse", url: "/pulse", width: 1200, height: 675 },
    { name: "05-compare", url: "/compare?s=NVDA,AMD", width: 1200, height: 675 },
  ];
  for (const s of shots) {
    const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: 2, isMobile: !!s.mobile });
    const page = await ctx.newPage();
    await page.goto(`${BASE}${s.url}`, { waitUntil: "networkidle", timeout: 120_000 });
    await page.waitForTimeout(1500);
    if (s.name === "02-analysis") await page.evaluate(() => window.scrollTo(0, 120));
    if (s.name === "05-compare") await page.evaluate(() => window.scrollTo(0, 260));
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, `${s.name}.png`) });
    console.log("captured", s.name);
    await ctx.close();
  }
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
