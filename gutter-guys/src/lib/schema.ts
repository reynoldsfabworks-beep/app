/**
 * JSON-LD builders. Everything comes from config, so the facts in structured
 * data always match the visible page.
 *
 * - One business entity (HomeAndConstructionBusiness, a LocalBusiness and
 *   Organization subtype) with a stable @id that every page refers to.
 * - Service-area business: locality only, never a street address.
 * - Hours, email, legal name, sameAs, priceRange only when provided.
 * - AggregateRating / Review only from real reviews in config.
 */
import { business, type Business } from "@config/business";
import { counties, type AreaCounty } from "@config/areas";
import {
  enabledServices,
  handyman,
  handymanTasks,
  type ServiceConfig,
} from "@config/services";
import type { FaqItem } from "@/content/faq";
import type { Guide } from "@/content/guides";
import { brandLine } from "@/content/pages";
import { allCities, type CityWithCounty } from "./areas";
import { formatMoney } from "./format";
import { absoluteUrl, logoPath, siteUrl } from "./site";

type JsonLd = Record<string, unknown>;

export const businessId = `${siteUrl}/#business`;
export const websiteId = `${siteUrl}/#website`;
const ogImage = () => absoluteUrl("/opengraph-image");

const california = { "@type": "State", name: "California" };

export function countyNode(county: AreaCounty): JsonLd {
  return {
    "@type": "AdministrativeArea",
    name: county.schemaName,
    containedInPlace: california,
  };
}

export function cityNode(city: CityWithCounty): JsonLd {
  return {
    "@type": "City",
    name: `${city.name}, CA`,
    containedInPlace: countyNode(city.county),
  };
}

/** Every county (AdministrativeArea) and every listed city (City) from config/areas.ts. */
export function areaServed(): JsonLd[] {
  const nodes: JsonLd[] = counties.map(countyNode);
  for (const county of counties) {
    if (county.cityCounty)
      nodes.push({
        "@type": "City",
        name: `${county.name}, CA`,
        containedInPlace: california,
      });
  }
  for (const city of allCities()) nodes.push(cityNode(city));
  return nodes;
}

export function sameAs(b: Business = business): string[] {
  return Object.values(b.profiles).filter((url) => url.trim() !== "");
}

export function businessSchema(b: Business = business): JsonLd {
  const node: JsonLd = {
    "@type": "HomeAndConstructionBusiness",
    "@id": businessId,
    name: b.name,
    alternateName: `${b.name} ${b.baseCity}`,
    description: `${brandLine}: gutter cleaning, gutter services and handyman work for homes across the ${b.region} and nearby counties.`,
    slogan: b.tagline,
    url: absoluteUrl("/"),
    logo: { "@type": "ImageObject", url: absoluteUrl(logoPath) },
    image: [ogImage(), absoluteUrl(logoPath)],
    telephone: b.phone.e164,
    address: {
      "@type": "PostalAddress",
      addressLocality: b.baseCity,
      addressRegion: b.state,
      addressCountry: "US",
    },
    areaServed: areaServed(),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Gutter and home care services",
      itemListElement: [
        ...enabledServices.map((s) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: s.name,
            url: absoluteUrl(`/services/${s.slug}`),
          },
        })),
        ...(handyman.enabled
          ? [
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: handyman.name,
                  url: absoluteUrl(`/services#${handyman.slug}`),
                },
              },
            ]
          : []),
      ],
    },
    knowsAbout: [
      "Gutter cleaning",
      "Downspouts",
      "Rain gutters",
      "Gutter guards",
      "Winter storm preparation",
      ...(handyman.enabled ? handymanTasks.map((t) => t.name) : []),
    ],
  };

  if (b.legalName) node.legalName = b.legalName;
  if (b.email) node.email = b.email;
  if (b.foundedYear) node.foundingDate = String(b.foundedYear);
  if (b.founder)
    node.founder = {
      "@type": "Person",
      name: b.founder.name,
      jobTitle: b.founder.title,
    };
  const links = sameAs(b);
  if (links.length > 0) node.sameAs = links;
  if (b.pricing.published)
    node.priceRange = `From ${formatMoney(b.pricing.minimumJob)}`;
  if (b.hours && b.hours.length > 0) {
    node.openingHoursSpecification = b.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    }));
  }
  if (b.reviews.length > 0) {
    const total = b.reviews.reduce((sum, r) => sum + r.rating, 0);
    node.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number((total / b.reviews.length).toFixed(1)),
      reviewCount: b.reviews.length,
      bestRating: 5,
      worstRating: 1,
    };
    node.review = b.reviews.map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.author },
      datePublished: r.date,
      reviewBody: r.body,
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating,
        bestRating: 5,
        worstRating: 1,
      },
    }));
  }
  return node;
}

export function websiteSchema(b: Business = business): JsonLd {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    name: b.name,
    alternateName: `${b.name} ${b.baseCity}`,
    url: absoluteUrl("/"),
    inLanguage: "en-US",
    publisher: { "@id": businessId },
  };
}

/** Site-wide graph, rendered once in the root layout. */
export function siteGraph(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": [websiteSchema(), businessSchema()],
  };
}

const provider = () => ({
  "@type": "HomeAndConstructionBusiness",
  "@id": businessId,
  name: business.name,
});

export function serviceSchema(
  service: ServiceConfig,
  description: string,
): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: service.name,
    description,
    url: absoluteUrl(`/services/${service.slug}`),
    provider: provider(),
    areaServed: areaServed(),
    audience: { "@type": "Audience", audienceType: "Homeowners" },
  };
}

/** "Gutter cleaning in Fremont" on a city or county page. */
export function localServiceSchema(opts: {
  name: string;
  description: string;
  path: string;
  area: JsonLd;
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    serviceType: "Gutter cleaning",
    description: opts.description,
    url: absoluteUrl(opts.path),
    provider: provider(),
    areaServed: opts.area,
  };
}

export function faqSchema(items: FaqItem[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer.join(" ") },
    })),
  };
}

export function articleSchema(guide: Guide): JsonLd {
  const url = absoluteUrl(`/guides/${guide.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    url,
    mainEntityOfPage: url,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    inLanguage: "en-US",
    image: ogImage(),
    author: {
      "@type": "Organization",
      "@id": businessId,
      name: business.name,
      url: absoluteUrl("/"),
    },
    publisher: { "@id": businessId },
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbSchema(crumbs: Crumb[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

/** Safe serialization for a <script type="application/ld+json"> tag. */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
