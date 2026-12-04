import { counties } from "@config/areas";
import { enabledServices } from "@config/services";
import { contentDates } from "@/content/dates";
import { guides } from "@/content/guides";
import { pages } from "@/content/pages";
import { serviceContent } from "@/content/services";
import { allCities, cityPath, countyPath } from "./areas";
import { bookingLive } from "./bookingStatus";

export type IndexableRoute = {
  path: string;
  label: string;
  lastModified: string;
};

/** Every public, indexable page. Drives the sitemap, llms.txt and IndexNow. */
export function indexableRoutes(): IndexableRoute[] {
  return [
    { path: "/", label: "Home", lastModified: contentDates.home },
    {
      path: pages.services.path,
      label: "Services",
      lastModified: contentDates.services,
    },
    ...enabledServices
      .filter((s) => serviceContent[s.slug])
      .map((s) => ({
        path: `/services/${s.slug}`,
        label: s.name,
        lastModified: contentDates.services,
      })),
    {
      path: pages.serviceAreas.path,
      label: "Service areas",
      lastModified: contentDates.areas,
    },
    ...counties.map((c) => ({
      path: countyPath(c),
      label: `Gutter cleaning in ${c.name}`,
      lastModified: contentDates.areas,
    })),
    ...allCities().map((c) => ({
      path: cityPath(c),
      label: `Gutter cleaning in ${c.name}`,
      lastModified: contentDates.areas,
    })),
    {
      path: pages.pricing.path,
      label: "Pricing",
      lastModified: contentDates.pricing,
    },
    {
      path: pages.guides.path,
      label: "Guides",
      lastModified: latest(guides.map((g) => g.dateModified)),
    },
    ...guides.map((g) => ({
      path: `/guides/${g.slug}`,
      label: g.title,
      lastModified: g.dateModified,
    })),
    { path: pages.faq.path, label: "FAQ", lastModified: contentDates.faq },
    {
      path: pages.about.path,
      label: "About",
      lastModified: contentDates.about,
    },
    {
      path: pages.contact.path,
      label: "Contact",
      lastModified: contentDates.contact,
    },
    {
      path: pages.quote.path,
      label: "Request a quote",
      lastModified: contentDates.quote,
    },
    ...(bookingLive()
      ? [
          {
            path: pages.book.path,
            label: "Book online",
            lastModified: contentDates.book,
          },
        ]
      : []),
    {
      path: pages.privacy.path,
      label: "Privacy policy",
      lastModified: contentDates.privacy,
    },
    {
      path: pages.terms.path,
      label: "Terms of use",
      lastModified: contentDates.terms,
    },
    {
      path: pages.cookies.path,
      label: "Cookie policy",
      lastModified: contentDates.cookies,
    },
    {
      path: pages.accessibility.path,
      label: "Accessibility statement",
      lastModified: contentDates.accessibility,
    },
  ];
}

function latest(dates: string[]): string {
  return [...dates].sort().at(-1) ?? contentDates.guides;
}
