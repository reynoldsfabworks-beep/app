import { describe, expect, it } from "vitest";
import { counties } from "@config/areas";
import { enabledServices } from "@config/services";
import { guides } from "@/content/guides";
import { allCities, cityPath, countyPath } from "@/lib/areas";
import { buildLlmsTxt } from "@/lib/llms";
import { buildRobotsTxt, crawlers } from "@/lib/robots";
import { indexableRoutes } from "@/lib/routes";
import { pageMetadata, withPrice } from "@/lib/seo";
import { resolveSiteUrl } from "@/lib/site";

describe("robots.txt", () => {
  const txt = buildRobotsTxt("https://example.com/sitemap.xml");

  it.each([
    "Googlebot",
    "Google-Extended",
    "Bingbot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "GPTBot",
    "Claude-SearchBot",
    "Claude-User",
    "ClaudeBot",
    "PerplexityBot",
    "Perplexity-User",
    "Applebot",
    "Applebot-Extended",
    "GrokBot",
  ])("names %s with a comment above it", (agent) => {
    const lines = txt.split("\n");
    const i = lines.indexOf(`User-agent: ${agent}`);
    expect(i).toBeGreaterThan(0);
    expect(lines[i - 1].startsWith("# ")).toBe(true);
  });

  it("allows everything except the API and points to the sitemap", () => {
    expect(txt).toContain("User-agent: *\nAllow: /\nDisallow: /api/");
    expect(txt).not.toMatch(/Disallow: \/\s*$/m);
    expect(txt).toContain("Sitemap: https://example.com/sitemap.xml");
    expect(crawlers.length).toBeGreaterThanOrEqual(14);
  });
});

describe("sitemap routes", () => {
  const routes = indexableRoutes();
  const paths = routes.map((r) => r.path);

  it("covers every service, county, city and guide", () => {
    for (const s of enabledServices)
      expect(paths).toContain(`/services/${s.slug}`);
    for (const c of counties) expect(paths).toContain(countyPath(c));
    for (const c of allCities()) expect(paths).toContain(cityPath(c));
    for (const g of guides) expect(paths).toContain(`/guides/${g.slug}`);
  });

  it("has unique paths, real dates and no noindex pages", () => {
    expect(new Set(paths).size).toBe(paths.length);
    for (const r of routes)
      expect(r.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(paths).not.toContain("/quote/sent");
  });

  it("includes the legal pages", () => {
    for (const p of ["/privacy", "/terms", "/cookies", "/accessibility"])
      expect(paths).toContain(p);
  });

  it("uses the requested URL shapes", () => {
    expect(paths).toContain("/service-areas/alameda-county/fremont");
    expect(paths).toContain("/services/gutter-cleaning");
  });
});

describe("metadata", () => {
  it("adds the brand name to titles and a canonical URL", () => {
    const m = pageMetadata({
      title: "Gutter Cleaning in Fremont, CA",
      description: "x",
      path: "/service-areas/alameda-county/fremont",
    });
    expect(m.title).toEqual({
      absolute: "Gutter Cleaning in Fremont, CA | Gutter Guys",
    });
    expect(String(m.alternates?.canonical)).toMatch(
      /\/service-areas\/alameda-county\/fremont$/,
    );
  });

  it("puts the starting price in titles and descriptions when it fits", () => {
    const meta = {
      title: "Gutter Cleaning in Fremont, CA",
      description: "Gutter cleaning in Fremont. Call (510) 371-4872.",
    };
    expect(withPrice(meta, 150, true)).toEqual({
      title: "Gutter Cleaning in Fremont, CA, From $150",
      description:
        "Gutter cleaning in Fremont. From $150. See your price and book online.",
    });
    expect(withPrice(meta, null, true)).toBe(meta);
    const long = { title: "T", description: "x".repeat(150) };
    expect(withPrice(long, 150, true).description).toBe(long.description);
  });

  it("reads the domain from SITE_URL", () => {
    expect(resolveSiteUrl({ SITE_URL: "https://example.com/" })).toBe(
      "https://example.com",
    );
    expect(
      resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "gg.vercel.app" }),
    ).toBe("https://gg.vercel.app");
    expect(resolveSiteUrl({})).toBe("http://localhost:3000");
  });
});

describe("llms.txt", () => {
  const txt = buildLlmsTxt();
  it("states the business, phone and every county", () => {
    expect(txt).toMatch(/^# Gutter Guys/);
    expect(txt).toContain("(510) 371-4872");
    for (const c of counties) expect(txt).toContain(c.name);
  });
});
