import { describe, expect, it } from "vitest";
import { business } from "@/content/business";
import { pages, cityPageCopy } from "@/content/pages";
import { services, confirmedServices } from "@/content/services";
import { guides } from "@/content/guides";
import { getFaqs } from "@/content/faq";
import { healthCheck } from "@/content/healthCheck";
import { siteConfig } from "@/content/site";
import { quoteCopy } from "@/content/quote";
import { privacySections } from "@/content/privacy";
import { wordCount } from "./fixtures";

const allCopy = [
  ...Object.values(pages),
  ...business.cities.map(cityPageCopy),
  ...services.map((s) => ({ path: `/services/${s.slug}`, title: s.metaTitle, description: s.metaDescription, answer: s.answer })),
  ...guides.map((g) => ({ path: `/guides/${g.slug}`, title: g.metaTitle, description: g.description, answer: g.answer })),
];

describe("answer-first copy", () => {
  it.each(allCopy.map((c) => [c.path, c.answer]))("%s opens with a 40-60 word answer", (_path, answer) => {
    const n = wordCount(answer);
    expect(n).toBeGreaterThanOrEqual(40);
    expect(n).toBeLessThanOrEqual(60);
  });
});

describe("metadata", () => {
  it("titles are unique", () => {
    const titles = allCopy.map((c) => c.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("descriptions are unique and at most 160 characters", () => {
    const descriptions = allCopy.map((c) => c.description);
    expect(new Set(descriptions).size).toBe(descriptions.length);
    for (const d of descriptions) expect(d.length, d).toBeLessThanOrEqual(160);
  });

  it("titles stay short enough for search results", () => {
    for (const c of allCopy) expect(c.title.length, c.title).toBeLessThanOrEqual(60);
  });
});

/** Every piece of visible copy, flattened. */
function visibleText(): string {
  return JSON.stringify([pages, services, guides, getFaqs(), healthCheck, siteConfig, quoteCopy.steps, privacySections, allCopy]);
}

describe("no unbacked claims", () => {
  // These need proof from the owner (business.ts) before they can appear.
  const banned: [RegExp, boolean][] = [
    [/\blicensed\b/i, Boolean(business.license)],
    [/\binsured\b/i, Boolean(business.insurance)],
    [/guarantee/i, false],
    [/\b(5|five)[- ]star/i, false],
    [/#1|number one/i, false],
    [/affordable|cheap/i, false],
    [/\bfast\b|same[- ]day/i, false],
    [/top[- ]rated|award/i, false],
    [/years of experience|years in business/i, Boolean(business.yearsInBusiness)],
    [/\$\s?\d/, Boolean(business.pricing)],
  ];
  it.each(banned.map(([re, allowed]) => [re.source, re, allowed] as const))("does not say %s without proof", (_s, re, allowed) => {
    if (allowed) return;
    expect(visibleText()).not.toMatch(re);
  });

  it("uses one phone number everywhere", () => {
    const phones = visibleText().match(/\(\d{3}\) \d{3}-\d{4}/g) ?? [];
    expect(phones.length).toBeGreaterThan(0);
    expect(new Set(phones)).toEqual(new Set([business.phone.display]));
  });

  it("contains no emoji", () => {
    expect(visibleText()).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});

describe("business facts", () => {
  it("phone link matches the display number", () => {
    expect(business.phone.e164).toBe("+15103714872");
    expect(business.phone.display.replace(/\D/g, "")).toBe(business.phone.e164.slice(2));
  });

  it("only confirmed services are live", () => {
    expect(confirmedServices.map((s) => s.slug)).toEqual(["gutter-cleaning"]);
  });

  it("health check has six questions", () => {
    expect(healthCheck.questions).toHaveLength(6);
  });

  it("every month has a seasonal message", () => {
    for (let m = 1; m <= 12; m++) expect(siteConfig.seasonMessages[m]).toBeTruthy();
  });

  it("guide dates are valid ISO dates and modified >= published", () => {
    for (const g of guides) {
      expect(g.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(g.dateModified >= g.datePublished).toBe(true);
    }
  });
});
