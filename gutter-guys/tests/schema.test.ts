import { describe, expect, it } from "vitest";
import { business, type Business } from "@config/business";
import { counties } from "@config/areas";
import { enabledServices, handyman } from "@config/services";
import { allCities } from "@/lib/areas";
import {
  areaServed,
  businessSchema,
  offerPrice,
  sameAs,
  serializeJsonLd,
  siteGraph,
} from "@/lib/schema";

describe("business structured data", () => {
  const node = businessSchema();

  it("names the founder as a person", () => {
    expect(node.founder).toEqual({
      "@type": "Person",
      name: "Jacob Reynolds",
      jobTitle: "Founder and owner",
    });
  });

  it("lists the ways to pay that the owner set", () => {
    expect(node.paymentAccepted).toBe(business.paymentMethods.join(", "));
  });

  it("pairs the brand with its area and service", () => {
    expect(node.name).toBe("Gutter Guys");
    expect(node.alternateName).toBeUndefined();
    expect(String(node.description)).toContain(
      "Gutter Guys, Bay Area gutter cleaning",
    );
  });

  it("uses the configured phone and no street address", () => {
    expect(node.telephone).toBe("+15103714872");
    const address = node.address as Record<string, string>;
    expect(address.addressLocality).toBe(business.baseCity);
    expect(address.streetAddress).toBeUndefined();
  });

  it("lists every county and every city in areaServed", () => {
    const names = areaServed().map((a) => a.name);
    for (const c of counties) expect(names).toContain(c.schemaName);
    for (const c of allCities()) expect(names).toContain(`${c.name}, CA`);
    expect(names).toContain("San Francisco, CA");
  });

  it("offers only enabled services, plus handyman work when it is on", () => {
    const catalog = node.hasOfferCatalog as {
      itemListElement: { itemOffered: { name: string } }[];
    };
    expect(catalog.itemListElement.map((o) => o.itemOffered.name)).toEqual([
      ...enabledServices.map((s) => s.name),
      ...(handyman.enabled ? [handyman.name] : []),
    ]);
  });

  it("leaves out facts that are not filled in", () => {
    const empty: Business = {
      ...business,
      founder: undefined,
      legalName: undefined,
      email: undefined,
      hours: undefined,
      reviews: [],
      profiles: {
        googleBusinessProfile: "",
        yelp: "",
        facebook: "",
        instagram: "",
        nextdoor: "",
        angi: "",
      },
      pricing: { ...business.pricing, published: false },
      paymentMethods: [],
    };
    const n = businessSchema(empty);
    for (const key of [
      "founder",
      "legalName",
      "email",
      "openingHoursSpecification",
      "aggregateRating",
      "review",
      "sameAs",
      "priceRange",
      "paymentAccepted",
    ]) {
      expect(n[key], key).toBeUndefined();
    }
  });

  it("adds hours, sameAs and price only from real config values", () => {
    const filled: Business = {
      ...business,
      legalName: "Example LLC",
      hours: [{ days: ["Monday"], opens: "07:00", closes: "18:00" }],
      reviews: [{ author: "A", rating: 5, body: "Great", date: "2026-01-01" }],
      profiles: {
        googleBusinessProfile: "",
        yelp: "https://www.yelp.com/biz/example",
        facebook: "",
        instagram: "",
        nextdoor: "",
        angi: "",
      },
      pricing: { ...business.pricing, published: true },
    };
    const n = businessSchema(filled);
    expect(n.legalName).toBe("Example LLC");
    expect(n.openingHoursSpecification).toBeDefined();
    // Never a star average from hand-picked reviews (FTC review rule).
    expect(n.aggregateRating).toBeUndefined();
    expect(n.review).toBeUndefined();
    expect(sameAs(filled)).toEqual(["https://www.yelp.com/biz/example"]);
    expect(n.priceRange).toMatch(/^From \$/);
  });

  it("site graph holds WebSite and the business", () => {
    const graph = siteGraph()["@graph"] as { "@type": string }[];
    expect(graph.map((g) => g["@type"])).toEqual([
      "WebSite",
      "HomeAndConstructionBusiness",
    ]);
  });

  it("escapes < so JSON-LD cannot close its script tag", () => {
    expect(serializeJsonLd({ x: "</script>" })).not.toContain("</script>");
  });
});

describe("prices in structured data", () => {
  it("matches the published prices and hides them when unpublished", () => {
    const cleaning = offerPrice("gutter-cleaning");
    if (business.pricing.published) {
      expect(cleaning?.[0]).toMatchObject({
        minPrice: business.pricing.minimumJob,
        priceCurrency: "USD",
      });
      expect(cleaning?.[1]).toMatchObject({
        price: business.pricing.perSqFt[1],
      });
    }
    const hidden: Business = {
      ...business,
      pricing: { ...business.pricing, published: false },
    };
    expect(offerPrice("gutter-cleaning", hidden)).toBeNull();
    expect(offerPrice("gutter-repair")).toBeNull();
  });
});
