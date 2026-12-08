import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { counties } from "@config/areas";
import { services } from "@config/services";
import { offers } from "@config/offers";
import { countyContent } from "@/content/areas/counties";
import { cityContent } from "@/content/areas/cities";
import { serviceContent } from "@/content/services";
import { guides } from "@/content/guides";
import { pages } from "@/content/pages";
import { allCities } from "@/lib/areas";

const words = (s: string) => s.trim().split(/\s+/).length;

describe("service area coverage", () => {
  it("every county in config has local copy", () => {
    for (const c of counties)
      expect(countyContent[c.slug], c.slug).toBeDefined();
  });

  it("every city in config has local copy", () => {
    for (const c of allCities())
      expect(cityContent[c.slug], c.slug).toBeDefined();
  });

  it("there is no copy for counties or cities that are not listed", () => {
    expect(Object.keys(countyContent).sort()).toEqual(
      counties.map((c) => c.slug).sort(),
    );
    expect(Object.keys(cityContent).sort()).toEqual(
      allCities()
        .map((c) => c.slug)
        .sort(),
    );
  });

  it("city slugs are unique and nearby links point at listed cities", () => {
    const slugs = allCities().map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const c of allCities()) {
      for (const n of c.nearby) expect(slugs, `${c.slug} -> ${n}`).toContain(n);
      expect(c.nearby).not.toContain(c.slug);
    }
  });

  it("includes all nine Bay Area counties as core", () => {
    expect(counties.filter((c) => c.tier === "core")).toHaveLength(9);
  });
});

describe("answer-first openers are 40-60 words", () => {
  const answers: [string, string][] = [
    ...Object.entries(countyContent).map(
      ([k, v]) => [`county ${k}`, v.answer] as [string, string],
    ),
    ...Object.entries(cityContent).map(
      ([k, v]) => [`city ${k}`, v.answer] as [string, string],
    ),
    ...Object.entries(serviceContent).map(
      ([k, v]) => [`service ${k}`, v.answer] as [string, string],
    ),
    ...guides.map((g) => [`guide ${g.slug}`, g.answer] as [string, string]),
    ...Object.entries(pages)
      // Private, noindex pages.
      .filter(
        ([k]) =>
          !["quoteSent", "quoteManage", "admin", "giftView", "review"].includes(
            k,
          ),
      )
      .map(([k, v]) => [`page ${k}`, v.answer] as [string, string]),
  ];
  it.each(answers)("%s", (_, answer) => {
    expect(words(answer)).toBeGreaterThanOrEqual(40);
    expect(words(answer)).toBeLessThanOrEqual(60);
  });
});

describe("meta descriptions", () => {
  it("county and city descriptions leave room for the phone number", () => {
    for (const v of [
      ...Object.values(countyContent),
      ...Object.values(cityContent),
    ]) {
      expect(v.description.length, v.description).toBeLessThanOrEqual(135);
    }
  });

  it("all descriptions are unique and under 160 characters", () => {
    const all = [
      ...Object.values(countyContent).map((v) => v.description),
      ...Object.values(cityContent).map((v) => v.description),
      ...Object.values(serviceContent).map((v) => v.description),
      ...guides.map((g) => g.description),
      ...Object.values(pages).map((p) => p.description),
    ];
    for (const d of all) expect(d.length, d).toBeLessThanOrEqual(160);
    expect(new Set(all).size).toBe(all.length);
  });

  it("all titles are unique", () => {
    const titles = [
      ...counties.map((c) => `Gutter Cleaning in ${c.name}, CA`),
      ...allCities().map((c) => `Gutter Cleaning in ${c.name}, CA`),
      ...Object.values(serviceContent).map((s) => s.title),
      ...guides.map((g) => g.metaTitle),
      ...Object.values(pages).map((p) => p.title),
    ];
    expect(new Set(titles).size).toBe(titles.length);
  });
});

describe("local and service copy is unique, not a template", () => {
  const sentencesOf = (text: string) =>
    text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => words(s) >= 6);

  it("no sentence is repeated across counties, cities, services and guides", () => {
    const seen = new Map<string, string>();
    const dupes: string[] = [];
    const add = (source: string, texts: string[]) => {
      for (const t of texts) {
        for (const s of sentencesOf(t)) {
          const prev = seen.get(s);
          if (prev && prev !== source)
            dupes.push(`"${s}" in ${prev} and ${source}`);
          seen.set(s, source);
        }
      }
    };
    for (const [k, v] of Object.entries(countyContent)) {
      add(`county:${k}`, [
        v.answer,
        ...v.storms,
        v.treesIntro,
        ...v.trees,
        ...v.homes,
        ...v.issues,
        v.timing,
      ]);
    }
    for (const [k, v] of Object.entries(cityContent)) {
      add(`city:${k}`, [
        v.answer,
        ...v.local,
        ...v.issues,
        v.costNote,
        v.timing,
      ]);
    }
    for (const [k, v] of Object.entries(serviceContent)) {
      add(`service:${k}`, [
        v.answer,
        ...v.sections.flatMap((s) =>
          s.blocks.flatMap((b) => ("text" in b ? [b.text] : [])),
        ),
      ]);
    }
    for (const g of guides) {
      add(`guide:${g.slug}`, [
        g.answer,
        ...g.sections.flatMap((s) =>
          s.blocks.flatMap((b) => ("text" in b ? [b.text] : [])),
        ),
      ]);
    }
    expect(dupes).toEqual([]);
  });

  it("every county and city answer names its place", () => {
    for (const c of counties)
      expect(countyContent[c.slug].answer).toContain(
        c.name.replace(/ County$/, ""),
      );
    for (const c of allCities())
      expect(cityContent[c.slug].answer).toContain(c.name);
  });
});

describe("services", () => {
  it("every service in config has page copy", () => {
    for (const s of services)
      expect(serviceContent[s.slug], s.slug).toBeDefined();
  });

  it("each service has three steps", () => {
    for (const v of Object.values(serviceContent))
      expect(v.steps).toHaveLength(3);
  });
});

describe("guides", () => {
  it("has the fourteen guides with valid dates and links", () => {
    expect(guides).toHaveLength(14);
    const slugs = guides.map((g) => g.slug);
    for (const g of guides) {
      expect(g.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(g.dateModified >= g.datePublished).toBe(true);
      for (const r of g.related) expect(slugs).toContain(r);
      for (const s of g.services)
        expect(services.map((x) => x.slug)).toContain(s);
      for (const id of g.priceOffers ?? [])
        expect(offers.map((o) => o.id)).toContain(id);
    }
  });
});

/* ---------- Brand and honesty guards over the source files ---------- */

function files(dir: string, exts: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (name === "node_modules" || name === ".next" || name.startsWith("."))
      return [];
    const p = join(dir, name);
    return statSync(p).isDirectory()
      ? files(p, exts)
      : exts.test(name)
        ? [p]
        : [];
  });
}

const root = process.cwd();
const sourceFiles = [
  ...files(join(root, "src"), /\.(tsx?|css|svg)$/),
  ...files(join(root, "config"), /\.ts$/),
  ...files(join(root, "public"), /\.(txt|svg|json)$/),
];

describe("rebrand", () => {
  it("no trace of the previous name, bridge imagery or orange", () => {
    const banned = [
      /golden\s*gate/i,
      /\bbridge\b/i,
      /\borange\b/i,
      /#cf3f13/i,
      /#f26a3b/i,
      /#b0340f/i,
    ];
    const hits: string[] = [];
    for (const f of sourceFiles) {
      const src = readFileSync(f, "utf8");
      for (const re of banned)
        if (re.test(src)) hits.push(`${f.replace(root, "")}: ${re}`);
    }
    expect(hits).toEqual([]);
  });
});

describe("no invented claims in copy", () => {
  // Facts like these may only come from config/business.ts, never from page copy.
  const banned = [
    /\blicensed\b/i,
    /\binsured\b/i,
    /\bbonded\b/i,
    /\bcertified\b/i,
    /\baward/i,
    /\bguarantee/i,
    /\bwarranty\b/i,
    /\byears of experience\b/i,
    /\byears in business\b/i,
    /\b\d+\+? years\b/i,
    /\b5[- ]star\b/i,
    /\btop[- ]rated\b/i,
    /\b#1\b/,
    /\bbest in\b/i,
    /\btrusted by\b/i,
    /\bhappy customers\b/i,
    /\$\d/,
  ];
  const copyFiles = files(join(root, "src/content"), /\.ts$/);
  // Guarantee wording lives only in src/lib/workPromise.ts, built from the
  // owner-approved `guarantee` in config/business.ts.
  const allowed: Record<string, string[]> = {};

  it.each(copyFiles.map((f) => [f.replace(root, "")]))("%s", (rel) => {
    const src = readFileSync(join(root, rel), "utf8");
    const hits = banned
      .filter((re) => re.test(src))
      .map(String)
      .filter((re) => !(allowed[rel] ?? []).includes(re));
    expect(hits).toEqual([]);
  });

  it("the terms only mention guarantees to say there are none, or to repeat the owner's promise", async () => {
    const { workTermsText } = await import("@/lib/workPromise");
    const { business } = await import("@config/business");
    const text = workTermsText();
    if (!business.guarantee)
      expect(text).toContain("Nothing on this website is a guarantee.");
    else expect(text).toContain(business.guarantee.detail);
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .filter((s) => /\bguarantee|\bwarranty\b/i.test(s));
    for (const s of sentences)
      expect(s).toMatch(/\b(nothing|only if it is written|not)\b/i);
  });

  it("the promise only names real services", async () => {
    const { business } = await import("@config/business");
    const { services } = await import("@config/services");
    for (const slug of business.guarantee?.services ?? [])
      expect(services.map((s) => s.slug)).toContain(slug);
  });

  it("a promise shows only once it is in config, and only for its services", async () => {
    const { business } = await import("@config/business");
    const { workPromise, workPromiseFaq, workTermsText } =
      await import("@/lib/workPromise");
    const saved = business.guarantee;
    try {
      business.guarantee = undefined;
      expect(workPromise()).toBeUndefined();
      expect(workPromiseFaq()).toBeNull();
      business.guarantee = {
        short: "Test promise",
        detail: "We come back for the test.",
        services: ["gutter-cleaning"],
      };
      expect(workPromise("gutter-cleaning")?.short).toBe("Test promise");
      expect(workPromise("dryer-vent-cleaning")).toBeUndefined();
      expect(workPromiseFaq()?.answer).toBe("We come back for the test.");
      expect(workTermsText()).toContain(
        "We also keep this promise: We come back for the test.",
      );
    } finally {
      business.guarantee = saved;
    }
  });
});

describe("home page lists", async () => {
  const { whyChooseUs, gutterSigns } = await import("@/content/pages");
  const { business } = await import("@config/business");
  const { getGuide } = await import("@/content/guides");

  it("'why choose us' only uses facts from config", () => {
    const items = whyChooseUs();
    for (const c of business.commitments ?? [])
      expect(items.map((i) => i.title)).toContain(c.title);
    if (!business.insurance)
      expect(items.some((i) => /insured/i.test(i.title))).toBe(false);
    if (!business.ownerOperated)
      expect(items.some((i) => /owner/i.test(i.title))).toBe(false);
    for (const i of items) expect(i.body.length).toBeGreaterThan(10);
  });

  it("the signs list links to a real guide", () => {
    expect(getGuide(gutterSigns.guideSlug)).toBeDefined();
    expect(gutterSigns.items.length).toBeGreaterThanOrEqual(4);
  });
});
