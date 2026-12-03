import { describe, expect, it } from "vitest";
import robots, { namedCrawlers } from "@/app/robots";
import sitemap from "@/app/sitemap";
import { buildLlmsTxt } from "@/lib/llms";
import { healthResult } from "@/content/healthCheck";
import { guides, publishedGuides, showDrafts } from "@/content/guides";
import { bayAreaMonth, seasonMessage } from "@/lib/season";
import { entitySentence } from "@/lib/site";

describe("robots.txt", () => {
  const r = robots();
  const rules = Array.isArray(r.rules) ? r.rules : [r.rules];

  it("names every crawler we want, plus *", () => {
    const agents = rules.map((x) => x.userAgent);
    for (const bot of namedCrawlers) expect(agents).toContain(bot);
    expect(agents).toContain("*");
    expect(namedCrawlers).toEqual(
      expect.arrayContaining([
        "Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "Claude-SearchBot",
        "Claude-User", "ClaudeBot", "PerplexityBot", "Google-Extended", "Applebot-Extended",
      ]),
    );
  });

  it("allows everything except /api/ in every group, and links the sitemap", () => {
    for (const rule of rules) {
      expect(rule.allow).toBe("/");
      expect(rule.disallow).toBe("/api/");
    }
    expect(r.sitemap).toBe("https://golden-gate-gutters.com/sitemap.xml");
  });
});

describe("sitemap", () => {
  const entries = sitemap();
  it("lists unique canonical URLs with lastModified", () => {
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const e of entries) {
      expect(e.url).toMatch(/^https:\/\/golden-gate-gutters\.com/);
      expect(String(e.lastModified)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("never lists API routes, draft guides or unconfirmed cities", () => {
    const urls = entries.map((e) => e.url).join(" ");
    expect(urls).not.toContain("/api/");
    for (const g of guides.filter((x) => x.draft)) expect(urls).not.toContain(g.slug);
    expect(urls).not.toMatch(/\/service-area\/[a-z]/);
  });
});

describe("llms.txt", () => {
  it("states the same entity facts as the site", () => {
    const txt = buildLlmsTxt();
    expect(txt).toContain(entitySentence());
    expect(txt).toContain("(510) 371-4872");
    expect(txt.startsWith("# Golden Gate Gutters")).toBe(true);
  });
});

describe("draft guides", () => {
  it("are hidden in Vercel production and shown elsewhere", () => {
    expect(showDrafts({ VERCEL_ENV: "production" })).toBe(false);
    expect(showDrafts({ VERCEL_ENV: "preview" })).toBe(true);
    expect(showDrafts({})).toBe(true);
    expect(showDrafts({ VERCEL_ENV: "production", SHOW_DRAFT_CONTENT: "true" })).toBe(true);
    const prod = publishedGuides({ VERCEL_ENV: "production" });
    expect(prod.every((g) => !g.draft)).toBe(true);
  });
});

describe("health check", () => {
  it("is calm: one minor sign alone is fine, a strong sign or two signs means due", () => {
    expect(healthResult({})).toBe("fine");
    expect(healthResult({ stains: true })).toBe("fine");
    expect(healthResult({ overflow: true })).toBe("due");
    expect(healthResult({ stains: true, sagging: true })).toBe("due");
    expect(healthResult({ overflow: false, plants: false, overdue: false, stains: false, sagging: false, downspouts: false })).toBe("fine");
  });
});

describe("season banner", () => {
  it("talks about the rains in fall", () => {
    expect(seasonMessage(9)).toMatch(/rain/i);
    expect(seasonMessage(10)).toMatch(/rain/i);
  });

  it("uses Bay Area time, not UTC", () => {
    // 5am UTC on Nov 1 is still Oct 31 in California.
    expect(bayAreaMonth(new Date("2026-11-01T05:00:00Z"))).toBe(10);
    expect(bayAreaMonth(new Date("2026-11-01T09:00:00Z"))).toBe(11);
  });
});
