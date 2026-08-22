/**
 * PEG Markets — brand asset generation.
 *
 * Generates editorial terrain artwork with the OpenAI Images API and writes
 * optimized WebP files into /public/art. Re-runnable: existing files are
 * skipped unless --force is passed. Pass asset names to generate a subset:
 *
 *   npx tsx scripts/generate-brand-assets.ts
 *   npx tsx scripts/generate-brand-assets.ts hero-terrain pricing-glow --force
 *
 * Requires OPENAI_API_KEY in the environment (never hardcode it).
 */
import { config as loadEnv } from "dotenv";
import OpenAI from "openai";
import sharp from "sharp";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

loadEnv({ path: ".env.local" });
loadEnv();

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  console.error("OPENAI_API_KEY is not set. Add it to .env.local and retry.");
  process.exit(1);
}
const openai = new OpenAI({ apiKey });

const OUT_DIR = path.join(process.cwd(), "public", "art");
mkdirSync(OUT_DIR, { recursive: true });

const BASE =
  "Luxury editorial landscape for an intelligent financial technology platform, " +
  "sophisticated architectural photography, warm ivory atmosphere, muted sage and charcoal palette, " +
  "soft directional daylight, extraordinary material detail, lots of negative space, restrained cinematic composition, " +
  "contemporary design magazine photography, no people, no text, no logos, no money, no coins, no candlesticks, no charts, no obvious fantasy elements.";

const ABSTRACT =
  "Minimal premium topographic terrain visualization, warm ivory background, delicate contour lines, " +
  "translucent geological layers, refined editorial art direction, sophisticated financial intelligence aesthetic, " +
  "calm, intelligent, very clean, no typography, no logos, no stock symbols, no charts.";

const DARK =
  "Cinematic abstract market terrain at night, deep charcoal field, subtle warm gold topographic elevation lines, " +
  "distant muted green light, premium institutional research aesthetic, sophisticated, restrained, " +
  "no cyberpunk, no neon, no trading screens, no text, no logos.";

type Asset = {
  name: string;
  prompt: string;
  size: "1536x1024" | "1024x1024" | "1024x1536";
  width: number; // output width
  quality?: "low" | "medium" | "high";
};

const ASSETS: Asset[] = [
  {
    name: "hero-terrain",
    prompt:
      "Miniature mountainous terrain with moss, pale stone and subtle vegetation seen from a low, slightly elevated angle, " +
      "a soft valley opening toward a bright hazy horizon, " + BASE,
    size: "1536x1024",
    width: 2048,
    quality: "high",
  },
  {
    name: "market-terrain-01",
    prompt:
      "Aerial view of layered sandstone ridges and a dry riverbed, pale cream and sage tones, fine geological striations, " + BASE,
    size: "1536x1024",
    width: 1800,
    quality: "high",
  },
  {
    name: "market-terrain-02",
    prompt:
      "Close macro of moss-covered stone steps rising like terraces, shallow depth of field, morning light, " + BASE,
    size: "1024x1536",
    width: 1200,
    quality: "high",
  },
  {
    name: "regime-landscape",
    prompt:
      "Wide calm highland plateau with soft fog pooling in low areas, layered distant ridgelines, ivory sky, " + BASE,
    size: "1536x1024",
    width: 1800,
    quality: "medium",
  },
  {
    name: "momentum-landscape",
    prompt:
      "A sharp ridge line ascending diagonally toward the upper right, wind-swept grasses, crisp light edge on stone, " + BASE,
    size: "1024x1536",
    width: 1200,
    quality: "medium",
  },
  {
    name: "risk-landscape",
    prompt:
      "Darker overcast cliff face with fractured basalt columns and a narrow ledge, cool shadow, moody but refined, " + BASE,
    size: "1024x1536",
    width: 1200,
    quality: "medium",
  },
  {
    name: "trend-landscape",
    prompt:
      "Gently rising terraced hillside with moss and pale limestone, clear structure of ascending layers, soft daylight, " + BASE,
    size: "1024x1536",
    width: 1200,
    quality: "medium",
  },
  {
    name: "topographic-field",
    prompt: ABSTRACT + " Represents market momentum as gently rising elevation with moss green accents.",
    size: "1536x1024",
    width: 1800,
    quality: "medium",
  },
  {
    name: "pricing-glow",
    prompt:
      "Very soft warm gold light field over an ivory surface, faint topographic contour suggestion, extremely minimal, airy, " + ABSTRACT,
    size: "1536x1024",
    width: 1600,
    quality: "medium",
  },
  {
    name: "pricing-free",
    prompt: "Single small smooth pale stone with moss on ivory ground, product-photography lighting, " + BASE,
    size: "1024x1024",
    width: 800,
    quality: "medium",
  },
  {
    name: "pricing-pro",
    prompt: "Small layered stack of sandstone with a moss ridge on ivory ground, product-photography lighting, " + BASE,
    size: "1024x1024",
    width: 800,
    quality: "medium",
  },
  {
    name: "pricing-desk",
    prompt: "Miniature mountain peak with dark stone and moss on ivory ground, product-photography lighting, " + BASE,
    size: "1024x1024",
    width: 800,
    quality: "medium",
  },
  {
    name: "dark-terrain",
    prompt: DARK,
    size: "1536x1024",
    width: 1800,
    quality: "high",
  },
  {
    name: "og-background",
    prompt:
      "Very wide quiet terrain with soft contour suggestion and an empty ivory sky occupying the upper two thirds, " + BASE,
    size: "1536x1024",
    width: 1600,
    quality: "medium",
  },
];

const MODEL_CANDIDATES = ["gpt-image-2", "gpt-image-1.5", "gpt-image-1"] as const;

async function generate(asset: Asset) {
  let lastError: unknown;
  for (const model of MODEL_CANDIDATES) {
    try {
      const res = await openai.images.generate({
        model,
        prompt: asset.prompt,
        size: asset.size,
        quality: asset.quality ?? "medium",
        n: 1,
      });
      const b64 = res.data?.[0]?.b64_json;
      if (!b64) throw new Error("No image data returned");
      console.log(`  model: ${model}`);
      return Buffer.from(b64, "base64");
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`  ${model} unavailable (${msg.slice(0, 80)}), trying next…`);
    }
  }
  throw lastError;
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const only = args.filter((a) => !a.startsWith("--"));
  const targets = only.length ? ASSETS.filter((a) => only.includes(a.name)) : ASSETS;

  for (const asset of targets) {
    const out = path.join(OUT_DIR, `${asset.name}.webp`);
    if (existsSync(out) && !force) {
      console.log(`skip ${asset.name} (exists)`);
      continue;
    }
    console.log(`generate ${asset.name}…`);
    try {
      const png = await generate(asset);
      const webp = await sharp(png).resize({ width: asset.width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
      writeFileSync(out, webp);
      console.log(`  wrote ${path.relative(process.cwd(), out)} (${Math.round(webp.length / 1024)} KB)`);
    } catch (err) {
      console.error(`  failed ${asset.name}:`, err instanceof Error ? err.message : err);
    }
  }
}

main();
