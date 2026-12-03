import { siteConfig } from "@/content/site";
import { confirmedServices } from "@/content/services";
import { publishedGuides } from "@/content/guides";
import { cityPageCities } from "./cities";

/**
 * Is this internal path live? Used to drop nav items and links that point to
 * pages hidden by config (unconfirmed services, draft guides, cities without
 * enough local content).
 */
export function isLivePath(href: string): boolean {
  if (href.startsWith("/services/")) {
    return confirmedServices.some((s) => href === `/services/${s.slug}`);
  }
  if (href === "/guides") return publishedGuides().length > 0;
  if (href.startsWith("/guides/")) {
    return publishedGuides().some((g) => href === `/guides/${g.slug}`);
  }
  if (href.startsWith("/service-area/")) {
    return cityPageCities().some((c) => href === `/service-area/${c.slug}`);
  }
  return true;
}

export function liveLinks<T extends { href: string }>(links: T[]): T[] {
  return links.filter((l) => isLivePath(l.href));
}

export function mainNav() {
  return liveLinks([...siteConfig.nav]);
}
