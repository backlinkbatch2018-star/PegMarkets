/** Renders orynth-assets/hero.png (1200×675) from the running app's OG renderer. */
import { writeFileSync } from "node:fs";
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const res = await fetch(`${BASE}/api/orynth-hero`);
if (!res.ok) throw new Error(`hero render failed: ${res.status}`);
writeFileSync("orynth-assets/hero.png", Buffer.from(await res.arrayBuffer()));
console.log("wrote orynth-assets/hero.png");
