import { describe, expect, it } from "vitest";
import { getFaqs } from "@/content/faq";
import { guides } from "@/content/guides";
import { services } from "@/content/services";
import {
  articleSchema,
  breadcrumbSchema,
  faqSchema,
  localBusinessSchema,
  serializeJsonLd,
  serviceSchema,
  websiteSchema,
} from "@/lib/schema";
import { withConfirmedCities } from "./fixtures";

const roundTrip = (v: unknown) => JSON.parse(serializeJsonLd(v as Record<string, unknown>));

describe("JSON-LD builders", () => {
  const all = [
    localBusinessSchema(),
    websiteSchema(),
    ...services.map((s) => serviceSchema(s)),
    faqSchema(getFaqs()),
    ...guides.map((g) => articleSchema(g)),
    breadcrumbSchema([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }]),
  ];

  it.each(all.map((s) => [s["@type"] as string, s]))("%s is valid JSON with @context and @type", (_t, schema) => {
    const parsed = roundTrip(schema);
    expect(parsed["@context"]).toBe("https://schema.org");
    expect(parsed["@type"]).toBeTruthy();
  });

  it("escapes < so JSON-LD cannot break out of its script tag", () => {
    expect(serializeJsonLd({ text: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });
});

describe("LocalBusiness", () => {
  const lb = localBusinessSchema();

  it("uses HomeAndConstructionBusiness with name, url, logo and telephone", () => {
    expect(lb["@type"]).toBe("HomeAndConstructionBusiness");
    expect(lb.name).toBe("Golden Gate Gutters");
    expect(lb.telephone).toBe("+15103714872");
    expect(lb.url).toBe("https://golden-gate-gutters.com");
    expect(String(lb.logo)).toMatch(/^https:\/\/golden-gate-gutters\.com\//);
  });

  it("has no street address (service-area business)", () => {
    expect(lb).not.toHaveProperty("address");
  });

  it("has no ratings, reviews, hours, email or sameAs until provided", () => {
    expect(lb).not.toHaveProperty("aggregateRating");
    expect(lb).not.toHaveProperty("review");
    expect(lb).not.toHaveProperty("openingHoursSpecification");
    expect(lb).not.toHaveProperty("email");
    expect(lb).not.toHaveProperty("sameAs");
  });

  it("falls back to the Bay Area as a Place while no city is confirmed", () => {
    expect(lb.areaServed).toEqual([{ "@type": "Place", name: "San Francisco Bay Area" }]);
  });

  it("lists only confirmed cities as City entries", () => {
    const withCities = localBusinessSchema(withConfirmedCities());
    const area = withCities.areaServed as { "@type": string; name: string }[];
    expect(area.map((a) => a["@type"])).toEqual(["City", "City"]);
    expect(area.map((a) => a.name)).toEqual(["Newark", "Fremont"]);
  });

  it("adds rating markup only from real reviews", () => {
    const b = withConfirmedCities({
      reviews: [
        { author: "A. Customer", rating: 5, body: "Great job.", date: "2026-10-01" },
        { author: "B. Customer", rating: 4, body: "Good work.", date: "2026-10-05" },
      ],
    });
    const withReviews = localBusinessSchema(b);
    expect(withReviews.aggregateRating).toMatchObject({ ratingValue: 4.5, reviewCount: 2 });
    expect(withReviews.review).toHaveLength(2);
  });
});

describe("Article", () => {
  it("carries datePublished and dateModified from the guide", () => {
    for (const g of guides) {
      const a = articleSchema(g);
      expect(a.datePublished).toBe(g.datePublished);
      expect(a.dateModified).toBe(g.dateModified);
    }
  });
});
