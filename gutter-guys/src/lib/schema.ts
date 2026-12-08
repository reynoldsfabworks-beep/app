/**
 * JSON-LD builders. Everything comes from config, so the facts in structured
 * data always match the visible page.
 *
 * - One business entity (HomeAndConstructionBusiness, a LocalBusiness and
 *   Organization subtype) with a stable @id that every page refers to.
 * - Service-area business: locality only, never a street address.
 * - Hours, email, legal name, sameAs, priceRange only when provided.
 * - No star average: individual Review nodes sit next to the reviews shown
 *   on the home page (components/home/Reviews.tsx), never a hand-picked average.
 * - Prices on offers only when the owner has published them.
 */
import { business, type Business } from "@config/business";
import { counties, type AreaCounty } from "@config/areas";
import {
  enabledServices,
  advertisedTasks,
  handyman,
  type ServiceConfig,
} from "@config/services";
import type { FaqItem } from "@/content/faq";
import type { Guide } from "@/content/guides";
import { brandLine } from "@/content/pages";
import { allCities, type CityWithCounty } from "./areas";
import { guardEstimate } from "./estimate";
import { formatMoney } from "./format";
import { serviceFromPrice } from "./jobPrice";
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
    description: `${brandLine}: gutter and window cleaning, outdoor home cleaning and handyman work for homes across the ${b.region} and nearby counties.`,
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
        ...enabledServices.map((s) => {
          const price = offerPrice(s.slug, b);
          return {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: s.name,
              url: absoluteUrl(`/services/${s.slug}`),
            },
            ...(price ? { priceSpecification: price } : {}),
          };
        }),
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
      ...enabledServices.map((s) => s.name),
      "Rain gutters",
      "Downspouts",
      "Clogged gutters",
      "Gutter maintenance",
      "Winter storm preparation",
      ...(handyman.enabled ? advertisedTasks.map((t) => t.name) : []),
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
  if (b.paymentMethods.length > 0)
    node.paymentAccepted = b.paymentMethods.join(", ");
  if (b.hours && b.hours.length > 0) {
    node.openingHoursSpecification = b.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    }));
  }
  return node;
}

const STORY_LABEL = {
  1: "one story",
  2: "two stories",
  3: "three or more stories",
} as const;

/**
 * What a service costs, for its offer: the starting price, then the rate per
 * square foot of the home by stories. The same numbers as the prices page.
 * Nothing when prices are not published or the service is quoted on site.
 */
export function offerPrice(
  slug: string,
  b: Business = business,
): JsonLd[] | null {
  const p = b.pricing;
  if (!p.published) return null;
  const perSqFt = (rates: Record<1 | 2 | 3, number>, what: string) =>
    ([1, 2, 3] as const).map((stories) => ({
      "@type": "UnitPriceSpecification",
      price: rates[stories],
      priceCurrency: "USD",
      unitText: `per square foot of the home, ${STORY_LABEL[stories]}, ${what}`,
    }));
  if (slug === "gutter-cleaning")
    return [
      {
        "@type": "PriceSpecification",
        minPrice: p.minimumJob,
        priceCurrency: "USD",
      },
      ...perSqFt(p.perSqFt, "gutter cleaning"),
    ];
  if (slug === "gutter-guard-installation" && p.guards) {
    const lowest = Math.min(
      ...p.homeSizes.flatMap((h) =>
        ([1, 2, 3] as const).map(
          (stories) =>
            guardEstimate(p, { stories, size: { kind: "home", id: h.id } })
              ?.total[0] ?? Infinity,
        ),
      ),
    );
    return [
      ...(Number.isFinite(lowest)
        ? [
            {
              "@type": "PriceSpecification",
              minPrice: lowest,
              priceCurrency: "USD",
            },
          ]
        : []),
      ...perSqFt(
        p.guards.perSqFt,
        "gutter guards installed, cleaning included",
      ),
    ];
  }
  const addOn = p.addOns[slug as keyof typeof p.addOns];
  if (addOn)
    return [
      {
        "@type": "UnitPriceSpecification",
        price: addOn.price,
        priceCurrency: "USD",
        unitText: `per ${addOn.unit}`,
      },
    ];
  // Set prices from config/offers.ts: the lowest starting price.
  const from = serviceFromPrice(slug);
  if (from !== null)
    return [
      {
        "@type": "PriceSpecification",
        minPrice: from,
        priceCurrency: "USD",
      },
    ];
  return null;
}

export function websiteSchema(b: Business = business): JsonLd {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    name: b.name,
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
