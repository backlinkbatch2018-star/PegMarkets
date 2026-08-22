import { OG_BACKGROUND } from "./embedded";
/** OG background as a data URL (embedded; no filesystem or network dependency). */
export async function ogBackground(): Promise<string | undefined> {
  return OG_BACKGROUND;
}
