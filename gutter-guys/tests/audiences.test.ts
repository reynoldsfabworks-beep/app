import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { offers } from "@config/offers";
import { audiences } from "@/content/audiences";
import { getFaqsById } from "@/content/faq";
import { pages } from "@/content/pages";
import { formatQuoteEmail } from "@/lib/email";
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

describe("pages for agents, landlords and storefronts", () => {
  it.each(audiences.map((a) => [a.key, a] as const))(
    "%s has a route, copy, real offers and real questions",
    (_, a) => {
      const copy = pages[a.key];
      expect(
        existsSync(join(root, "src/app", copy.path.slice(1), "page.tsx")),
      ).toBe(true);
      for (const id of a.offers)
        expect(offers.some((o) => o.id === id), id).toBe(true);
      expect(getFaqsById(a.faqIds).map((f) => f.id)).toEqual(a.faqIds);
      expect(indexableRoutes().map((r) => r.path)).toContain(copy.path);
    },
  );

  it("offers no special prices, packages or discounts of their own", () => {
    for (const a of audiences) {
      const t = textOf(a);
      expect(t, a.key).not.toMatch(/\$\s?\d|% off|discount|package price/i);
    }
  });

  it("storefronts are quoted from photos, not booked as a home job", () => {
    const shop = audiences.find((a) => a.key === "storefronts")!;
    expect(shop.offers).toEqual([]);
    const src = readFileSync(
      join(root, "src/components/content/AudiencePage.tsx"),
      "utf8",
    );
    expect(src).toContain('source="storefront"');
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
