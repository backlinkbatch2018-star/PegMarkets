/**
 * Produces every logo size from a curated transparent PNG mark.
 *   npx tsx scripts/apply-logo.ts public/brand/logo-candidates/logo-1.png
 */
import sharp from "sharp";
import { writeFileSync, mkdirSync } from "node:fs";

const src = process.argv[2];
if (!src) { console.error("usage: apply-logo <mark.png>"); process.exit(1); }
mkdirSync("orynth-assets", { recursive: true });

async function main() {
  // Trim transparent padding, then pad 8% so the mark breathes.
  const trimmed = await sharp(src).trim().toBuffer();
  const meta = await sharp(trimmed).metadata();
  const side = Math.max(meta.width!, meta.height!);
  const pad = Math.round(side * 0.08);
  const square = await sharp(trimmed).extend({ top: pad + Math.round((side - meta.height!) / 2), bottom: pad + Math.round((side - meta.height!) / 2), left: pad + Math.round((side - meta.width!) / 2), right: pad + Math.round((side - meta.width!) / 2), background: { r: 0, g: 0, b: 0, alpha: 0 } }).resize(1024, 1024).png().toBuffer();

  // Ink mark (transparent) and cream mark (for dark surfaces) — recolor via alpha mask.
  const alpha = await sharp(square).extractChannel("alpha").toBuffer();
  const tint = (hex: string) => sharp({ create: { width: 1024, height: 1024, channels: 3, background: hex } }).joinChannel(alpha).png().toBuffer();
  const ink = await tint("#171714");
  const cream = await tint("#f5f1e8");
  const gold = await tint("#c6a773");

  await sharp(ink).resize(512).toFile("public/brand/logo-mark.png");
  await sharp(cream).resize(512).toFile("public/brand/logo-mark-cream.png");
  await sharp(ink).resize(512).toFile("orynth-assets/logo-icon.png");
  await sharp(ink).resize(96).toFile("public/brand/logo-mark-96.png");
  await sharp(cream).resize(96).toFile("public/brand/logo-mark-cream-96.png");

  // App icons: ink rounded square with a gold-accented cream mark.
  const roundedRect = Buffer.from(`<svg width="1024" height="1024"><rect width="1024" height="1024" rx="224" fill="#171714"/></svg>`);
  const markOnDark = await sharp(cream).resize(700).toBuffer();
  const icon = await sharp(roundedRect).composite([{ input: markOnDark, left: 162, top: 162 }]).png().toBuffer();
  for (const [file, size] of [["public/icon-512.png", 512], ["public/icon-192.png", 192], ["public/apple-icon.png", 180]] as const) await sharp(icon).resize(size).toFile(file);
  const fav = await sharp(icon).resize(32).png().toBuffer();
  const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
  const dir = Buffer.alloc(16); dir[0] = 32; dir[1] = 32; dir.writeUInt16LE(1, 4); dir.writeUInt16LE(32, 6); dir.writeUInt32LE(fav.length, 8); dir.writeUInt32LE(22, 12);
  writeFileSync("public/favicon.ico", Buffer.concat([header, dir, fav]));
  // Social avatar: cream square with ink mark.
  const avatar = await sharp({ create: { width: 1024, height: 1024, channels: 4, background: "#f5f1e8" } }).composite([{ input: await sharp(ink).resize(640).toBuffer(), left: 192, top: 192 }]).png().toBuffer();
  await sharp(avatar).resize(512).toFile("public/brand/avatar.png");
  // Favicon SVG fallback -> PNG-based; keep icon.svg pointing to a PNG-embedded svg
  const b64 = (await sharp(icon).resize(64).png().toBuffer()).toString("base64");
  writeFileSync("public/icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><image href="data:image/png;base64,${b64}" width="64" height="64"/></svg>`);
  void gold;
  console.log("logo assets written");
}
main();
