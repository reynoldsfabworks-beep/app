import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { indexableRoutes } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return indexableRoutes().map((r) => ({
    url: absoluteUrl(r.path),
    lastModified: r.lastModified,
    priority: r.priority,
  }));
}
