import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

let cache: Promise<string | undefined> | null = null;
/** OG background as a data URL (so the image route has no network dependency). */
export function ogBackground() {
  if (!cache) {
    cache = readFile(path.join(process.cwd(), "public", "art", "og-background.jpg"))
      .then((b) => `data:image/jpeg;base64,${b.toString("base64")}`)
      .catch(() => undefined);
  }
  return cache;
}
