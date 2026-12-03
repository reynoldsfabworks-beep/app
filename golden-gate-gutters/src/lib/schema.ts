/**
 * JSON-LD builders. Everything is generated from the content config so the
 * facts in structured data always match the visible page.
 *
 * - No street address (service-area business).
 * - Opening hours, sameAs, email only when provided.
 * - No AggregateRating / Review unless real reviews exist in business.ts.
 */
import { business, type Business, type City } from "@/content/business";
import type { FaqItem } from "@/content/faq";
import type { Guide } from "@/content/guides";
import type { Service } from "@/content/services";
import { confirmedCities } from "./cities";
import { absoluteUrl, logoPath, siteUrl } from "./site";

type JsonLd = Record<string, unknown>;

export const businessId = `${siteUrl}/#business`;
export const websiteId = `${siteUrl}/#website`;

function cityNode(city: City): JsonLd {
  return {
    "@type": "City",
    name: city.name,
    containedInPlace: { "@type": "State", name: "California" },
  };
}

export function areaServed(b: Business = business): JsonLd[] {
  const cities = confirmedCities(b);
  if (cities.length > 0) return cities.map(cityNode);
  // No confirmed cities yet: fall back to the region the business serves.
  return [{ "@type": "Place", name: b.areaName }];
}

export function localBusinessSchema(b: Business = business): JsonLd {
  const node: JsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": businessId,
    name: b.name,
    description: `${b.name} provides ${b.service} in the ${b.areaName}.`,
    url: absoluteUrl("/"),
    logo: absoluteUrl(logoPath),
    image: absoluteUrl(logoPath),
    telephone: b.phone.e164,
    areaServed: areaServed(b),
    knowsAbout: ["Gutter cleaning", "Gutter maintenance", "Rain gutter debris removal"],
  };
  if (b.legalName) node.legalName = b.legalName;
  if (b.email) node.email = b.email;
  if (b.sameAs.length > 0) node.sameAs = b.sameAs;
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
      reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
    }));
  }
  return node;
}

export function websiteSchema(b: Business = business): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    name: b.name,
    url: absoluteUrl("/"),
    inLanguage: "en-US",
    publisher: { "@id": businessId },
  };
}

export function serviceSchema(service: Service, opts: { city?: City; b?: Business } = {}): JsonLd {
  const b = opts.b ?? business;
  const path = opts.city ? `/service-area/${opts.city.slug}` : `/services/${service.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.city ? `${service.name} in ${opts.city.name}` : service.name,
    serviceType: service.name,
    description: service.answer,
    url: absoluteUrl(path),
    provider: {
      "@type": "HomeAndConstructionBusiness",
      "@id": businessId,
      name: b.name,
      telephone: b.phone.e164,
      url: absoluteUrl("/"),
    },
    areaServed: opts.city ? [cityNode(opts.city)] : areaServed(b),
    audience: { "@type": "Audience", audienceType: "Homeowners" },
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

export function articleSchema(guide: Guide, b: Business = business): JsonLd {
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
    image: absoluteUrl("/opengraph-image"),
    author: { "@type": "Organization", "@id": businessId, name: b.name, url: absoluteUrl("/") },
    publisher: {
      "@type": "Organization",
      "@id": businessId,
      name: b.name,
      logo: { "@type": "ImageObject", url: absoluteUrl(logoPath) },
    },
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
