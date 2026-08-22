import { FONT_SANS, FONT_SANS_BOLD, FONT_SERIF, FONT_SERIF_ITALIC } from "./embedded";

function decode(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

let cache: { serif: ArrayBuffer; serifItalic: ArrayBuffer; sans: ArrayBuffer; sansBold: ArrayBuffer } | null = null;

/** Fonts for ImageResponse, decoded once per isolate. No filesystem access. */
export async function loadFonts() {
  if (!cache) cache = { serif: decode(FONT_SERIF), serifItalic: decode(FONT_SERIF_ITALIC), sans: decode(FONT_SANS), sansBold: decode(FONT_SANS_BOLD) };
  return cache;
}
