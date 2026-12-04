import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { business } from "@config/business";
import { offers } from "@config/offers";
import { audiences } from "@/content/audiences";
import { getFaqsById } from "@/content/faq";
import { pages } from "@/content/pages";
import { formatQuoteEmail } from "@/lib/email";
import { fromPrice, planFromPrice } from "@/lib/jobPrice";
import { mainNav } from "@/lib/nav";
import { indexableRoutes } from "@/lib/routes";

const root = join(__dirname, "..");
const textOf = (a: (typeof audiences)[number]) =>
  [
    pages[a.key].answer,
    pages[a.key].description,
    a.cta.heading,
    a.cta.body,
    ...a.sections.flatMap((s) => [
      s.heading,
      ...s.blocks.flatMap((b) =>
        b.type === "p"
          ? [b.text]
          : b.type === "table"
            ? b.rows.flat()
            : b.items,
      ),
    ]),
  ].join("\n");

describe("pages for agents, landlords, storefronts and HOAs", () => {
  it.each(audiences.map((a) => [a.key, a] as const))(
    "%s has a route, copy, real offers and real questions",
    (_, a) => {
      const copy = pages[a.key];
      expect(
        existsSync(join(root, "src/app", copy.path.slice(1), "page.tsx")),
      ).toBe(true);
      for (const id of a.offers)
        expect(
          offers.some((o) => o.id === id),
          id,
        ).toBe(true);
      expect(getFaqsById(a.faqIds).map((f) => f.id)).toEqual(a.faqIds);
      expect(indexableRoutes().map((r) => r.path)).toContain(copy.path);
    },
  );

  it("offers no special prices, packages or discounts of their own", () => {
    for (const a of audiences) {
      // The insurance limits from config are not prices.
      const t = textOf(a).replace(business.insurance?.detail ?? "", "");
      expect(t, a.key).not.toMatch(/\$\s?\d|% off|discount|package price/i);
    }
  });

  it.each([
    ["storefronts", "storefront"],
    ["communities", "community"],
  ] as const)(
    "%s are quoted from photos, not booked as a home job",
    (key, source) => {
      const a = audiences.find((x) => x.key === key)!;
      expect(a.offers).toEqual([]);
      expect(a.quote?.source).toBe(source);
      const src = readFileSync(
        join(root, "src/components/content/AudiencePage.tsx"),
        "utf8",
      );
      expect(src).toContain("source={quote.source}");
    },
  );

  it("marks HOA and apartment requests in the owner's email", () => {
    const e = formatQuoteEmail(
      {
        name: "Board Member",
        phone: "5105550100",
        email: "",
        location: "Fremont",
        service: "gutter-cleaning",
        message: "Twelve buildings, two stories",
        source: "community",
        consent: "yes",
        company: "",
      } as Parameters<typeof formatQuoteEmail>[0],
      0,
    );
    expect(e.subject).toMatch(/^HOA\/apartment quote: /);
    expect(e.text).toMatch(/HOA or apartment quote request/);
  });

  it("marks storefront requests in the owner's email", () => {
    const e = formatQuoteEmail(
      {
        name: "Shop Owner",
        phone: "5105550100",
        email: "",
        location: "Fremont",
        service: "window-cleaning",
        message: "Six panes, every two weeks",
        source: "storefront",
        consent: "yes",
        company: "",
      } as Parameters<typeof formatQuoteEmail>[0],
      2,
    );
    expect(e.subject).toMatch(/^Storefront quote: /);
    expect(e.text).toMatch(/storefront quote request/i);
  });
});

describe("repeat plans page", () => {
  it("is listed in the menu and the sitemap", () => {
    expect(mainNav.map((n) => n.href)).toContain(pages.plans.path);
    expect(indexableRoutes().map((r) => r.path)).toContain(pages.plans.path);
    expect(existsSync(join(root, "src/app/plans/page.tsx"))).toBe(true);
  });

  it("prices each plan visit from the one-time price and the plan factor", () => {
    for (const o of offers)
      for (const pl of o.plans ?? [])
        expect(planFromPrice(o, pl), `${o.id} ${pl.id}`).toBe(
          Math.round(fromPrice({ ...o, planOnly: false }) * pl.factor),
        );
  });

  it("the booking form picks the plan from a ?plan= link", () => {
    const src = readFileSync(
      join(root, "src/components/tools/JobBookingForm.tsx"),
      "utf8",
    );
    expect(src).toContain('params.get("plan")');
  });
});
