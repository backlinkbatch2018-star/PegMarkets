import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/history", "/watchlist", "/alerts", "/sign-in", "/sign-up"] }], sitemap: `${site.productionUrl}/sitemap.xml`, host: site.productionUrl };
}
