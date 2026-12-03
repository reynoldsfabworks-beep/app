import { siteConfig } from "@/content/site";
import { confirmedServices } from "@/content/services";
import { publishedGuides } from "@/content/guides";
import { faqLastUpdated } from "@/content/faq";
import { privacyLastUpdated } from "@/content/privacy";
import { cityPageCities } from "./cities";

export type SiteRoute = {
  path: string;
  /** ISO date the content last changed. */
  lastModified: string;
  priority: number;
  /** Short label for llms.txt. */
  label: string;
};

/**
 * Every indexable page, generated from config. Used by sitemap.ts, llms.txt
 * and tests. Draft guides are never listed.
 */
export function indexableRoutes(): SiteRoute[] {
  const updated = siteConfig.lastUpdated;
  const guides = publishedGuides().filter((g) => !g.draft);
  return [
    { path: "/", lastModified: updated, priority: 1, label: "Home" },
    ...confirmedServices.map((s) => ({ path: `/services/${s.slug}`, lastModified: updated, priority: 0.9, label: s.name })),
    { path: "/service-area", lastModified: updated, priority: 0.8, label: "Service area" },
    ...cityPageCities().map((c) => ({
      path: `/service-area/${c.slug}`,
      lastModified: updated,
      priority: 0.7,
      label: `Gutter cleaning in ${c.name}`,
    })),
    { path: "/quote", lastModified: updated, priority: 0.8, label: "Request a quote" },
    { path: "/faq", lastModified: faqLastUpdated, priority: 0.7, label: "FAQ" },
    ...(guides.length > 0 ? [{ path: "/guides", lastModified: guides.map((g) => g.dateModified).sort().at(-1)!, priority: 0.6, label: "Guides" }] : []),
    ...guides.map((g) => ({ path: `/guides/${g.slug}`, lastModified: g.dateModified, priority: 0.6, label: g.title })),
    { path: "/about", lastModified: updated, priority: 0.5, label: "About" },
    { path: "/privacy", lastModified: privacyLastUpdated, priority: 0.2, label: "Privacy policy" },
  ];
}
