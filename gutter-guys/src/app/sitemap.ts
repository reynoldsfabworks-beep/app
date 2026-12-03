import type { MetadataRoute } from "next";
import { indexableRoutes } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site";

/** lastmod comes from real content dates (src/content/dates.ts and each guide), not the build time. */
export default function sitemap(): MetadataRoute.Sitemap {
  return indexableRoutes().map((r) => ({
    url: absoluteUrl(r.path),
    lastModified: r.lastModified,
  }));
}
