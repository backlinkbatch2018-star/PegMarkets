/**
 * Generate PEG Markets logo-mark candidates with the OpenAI Images API.
 * Writes transparent PNGs to public/brand/logo-candidates/. Curate manually,
 * then run `npx tsx scripts/apply-logo.ts <candidate.png>` to produce all sizes.
 */
import { config as loadEnv } from "dotenv";
import OpenAI from "openai";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

loadEnv({ path: ".env.local" });
const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) { console.error("OPENAI_API_KEY missing"); process.exit(1); }
const openai = new OpenAI({ apiKey });
const out = path.join(process.cwd(), "public", "brand", "logo-candidates");
mkdirSync(out, { recursive: true });

const BASE = "Minimal flat vector logo mark for a premium financial intelligence brand called PEG. Single solid near-black (#171714) shape on a fully transparent background. No text, no letters, no gradients, no shadows, no 3D, no outline box. Geometric, refined, timeless, works at 16 pixels.";
const CONCEPTS = [
  "Three concentric open contour arcs (like a topographic map) converging toward a single solid circular point offset to the lower right — a market coordinate pinned on terrain.",
  "An abstract terrain marker: a single elegant contour line forming a rounded peak with a solid dot placed at the summit point.",
  "A stylized peg / focus point: a solid circle with two thin crescent contour arcs wrapping its upper-left, suggesting elevation lines.",
  "Minimal monogram-free mark: a smooth rising path line ending in a solid dot, enclosed by one thin partial contour ring.",
];

async function main() {
  for (let i = 0; i < CONCEPTS.length; i++) {
    const prompt = `${BASE} Concept: ${CONCEPTS[i]}`;
    try {
      const res = await openai.images.generate({ model: "gpt-image-2", prompt, size: "1024x1024", quality: "high", background: "transparent", output_format: "png", n: 1 });
      const b64 = res.data?.[0]?.b64_json;
      if (!b64) throw new Error("no image");
      const file = path.join(out, `logo-${i + 1}.png`);
      writeFileSync(file, Buffer.from(b64, "base64"));
      console.log("wrote", path.relative(process.cwd(), file));
    } catch (e) {
      console.error(`concept ${i + 1} failed:`, e instanceof Error ? e.message : e);
    }
  }
}
main();
