import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

const dir = path.join(process.cwd(), "src", "assets", "fonts");
let cache: Promise<{ serif: Buffer; serifItalic: Buffer; sans: Buffer; sansBold: Buffer }> | null = null;

export function loadFonts() {
  if (!cache) {
    cache = Promise.all([
      readFile(path.join(dir, "InstrumentSerif-Regular.ttf")),
      readFile(path.join(dir, "InstrumentSerif-Italic.ttf")),
      readFile(path.join(dir, "Geist-Regular.ttf")),
      readFile(path.join(dir, "Geist-SemiBold.ttf")),
    ]).then(([serif, serifItalic, sans, sansBold]) => ({ serif, serifItalic, sans, sansBold }));
  }
  return cache;
}
