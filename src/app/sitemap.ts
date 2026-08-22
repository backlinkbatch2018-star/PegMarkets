import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { TRACKED_UNIVERSE } from "@/config/universe";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const core = ["", "/pulse", "/compare", "/method", "/pricing", "/disclaimer", "/privacy", "/terms"].map((p) => ({ url: `${site.productionUrl}${p}`, lastModified: now, changeFrequency: (p === "" || p === "/pulse" ? "hourly" : "monthly") as "hourly" | "monthly", priority: p === "" ? 1 : 0.7 }));
  const symbols = TRACKED_UNIVERSE.map((u) => ({ url: `${site.productionUrl}/analyze/${u.symbol}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.6 }));
  return [...core, ...symbols];
}
