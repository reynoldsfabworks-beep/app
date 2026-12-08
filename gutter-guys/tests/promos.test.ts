import { describe, expect, it } from "vitest";
import {
  MAX_PROMOS,
  addPromo,
  livePromos,
  ownerPromos,
  promoAction,
  promoSchema,
  removePromo,
  type PromoInput,
} from "@/lib/promos";
import { memoryStore } from "@/lib/store";
import {
  bestPromo,
  promoAmount,
  promoDeals,
  promoOffText,
} from "@/lib/promoDiscount";

const good = {
  headline: "$25 off gutter cleaning",
  body: "Book before the rain.",
  link: "gutter-cleaning",
  starts: "2099-01-01",
  ends: "2099-01-31",
  place: "banner",
  confirm: true,
};

const parse = (over: Record<string, unknown> = {}) =>
  promoSchema.safeParse({ ...good, ...over });

const fieldOf = (over: Record<string, unknown>) => {
  const r = parse(over);
  return r.success ? null : r.error.issues[0]?.path[0];
};

describe("promotions on the owner page", () => {
  it("accepts a filled-in promotion", () => {
    const r = parse();
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.body).toBe("Book before the rain.");
  });

  it("needs a headline, a real button, the days in order and the owner's confirmation", () => {
    expect(fieldOf({ headline: "" })).toBe("headline");
    expect(fieldOf({ link: "https://example.com" })).toBe("link");
    expect(fieldOf({ link: "no-such-job" })).toBe("link");
    expect(fieldOf({ ends: "2098-12-31" })).toBe("ends");
    expect(fieldOf({ ends: "2100-02-01" })).toBe("ends");
    expect(fieldOf({ starts: "2000-01-01", ends: "2000-01-31" })).toBe("ends");
    expect(fieldOf({ place: "everywhere" })).toBe("place");
    expect(fieldOf({ confirm: false })).toBe("confirm");
  });

  it("never offers anything for a review", () => {
    expect(fieldOf({ headline: "10% off for a 5-star review" })).toBe(
      "headline",
    );
    expect(fieldOf({ body: "Leave us a Review and save" })).toBe("body");
  });

  it("shows only between the start and end days, newest first", () => {
    const list = [
      { id: "a", starts: "2026-12-01", ends: "2026-12-10", addedAt: 1 },
      { id: "b", starts: "2026-12-05", ends: "2026-12-31", addedAt: 2 },
      { id: "c", starts: "2026-12-20", ends: "2026-12-31", addedAt: 3 },
    ];
    expect(livePromos(list, "2026-12-08").map((p) => p.id)).toEqual(["b", "a"]);
    expect(livePromos(list, "2026-12-10").map((p) => p.id)).toEqual(["b", "a"]);
    expect(livePromos(list, "2026-12-11").map((p) => p.id)).toEqual(["b"]);
    expect(livePromos(list, "2026-11-30")).toEqual([]);
  });

  it("links only to this site's pages or a phone call", () => {
    expect(promoAction("none", true)).toBeNull();
    expect(promoAction("call", true)?.kind).toBe("call");
    expect(promoAction("gutter-cleaning", true)).toMatchObject({
      href: "/book?offer=gutter-cleaning",
    });
    expect(promoAction("book", true)).toMatchObject({ href: "/book" });
    // Without online booking, every page link goes to the quote form.
    expect(promoAction("gutter-cleaning", false)).toMatchObject({
      href: "/quote",
    });
  });

  it("adds, lists and removes, and keeps at most 20", async () => {
    const store = memoryStore();
    const input = parse().data as PromoInput;
    const r = await addPromo(store, input, 1);
    expect(r.ok).toBe(true);
    const list = await ownerPromos(store);
    expect(list).toHaveLength(1);
    expect(list[0].id).toMatch(/^p_[0-9a-f]{20}$/);
    expect(await removePromo(store, "not-an-id")).toEqual({ ok: false });
    expect(await removePromo(store, list[0].id)).toEqual({ ok: true });
    expect(await ownerPromos(store)).toHaveLength(0);
    for (let i = 0; i < MAX_PROMOS; i++) await addPromo(store, input, i);
    expect(await addPromo(store, input, 99)).toEqual({
      ok: false,
      error: "full",
    });
  });
});

describe("money off from a promotion", () => {
  it("checks the amount for dollars and percent off, and the job", () => {
    expect(fieldOf({ offKind: "dollars", offAmount: 0 })).toBe("offAmount");
    expect(fieldOf({ offKind: "dollars", offAmount: 501 })).toBe("offAmount");
    expect(fieldOf({ offKind: "dollars", offAmount: 2.5 })).toBe("offAmount");
    expect(fieldOf({ offKind: "percent", offAmount: 51 })).toBe("offAmount");
    expect(
      fieldOf({ offKind: "dollars", offAmount: 25, offOffer: "nope" }),
    ).toBe("offOffer");
    expect(
      parse({ offKind: "percent", offAmount: 10, offOffer: "gutter-cleaning" })
        .success,
    ).toBe(true);
    // No money off: the amount is not used.
    expect(parse({ offKind: "none", offAmount: -1 }).success).toBe(true);
  });

  it("stores the discount only when there is one", async () => {
    const store = memoryStore();
    const plain = promoSchema.parse(good);
    const withOff = promoSchema.parse({
      ...good,
      offKind: "dollars",
      offAmount: 25,
      offOffer: "gutter-cleaning",
    });
    const a = await addPromo(store, plain, 1, `p_${"a".repeat(20)}`);
    const b = await addPromo(store, withOff, 2, `p_${"b".repeat(20)}`);
    expect(a.ok && a.promo.off).toBeUndefined();
    expect(b.ok && b.promo.off).toEqual({
      kind: "dollars",
      amount: 25,
      offer: "gutter-cleaning",
    });
    expect(promoOffText({ kind: "dollars", amount: 25 })).toBe(
      "$25 off every job",
    );
    expect(
      promoOffText({ kind: "percent", amount: 10, offer: "gutter-cleaning" }),
    ).toBe("10% off gutter cleaning");
  });

  it("takes whole dollars off, never more than the price, and only for its job", () => {
    expect(promoAmount({ kind: "dollars", amount: 25 }, "x", 200)).toBe(25);
    expect(promoAmount({ kind: "dollars", amount: 25 }, "x", 20)).toBe(20);
    expect(promoAmount({ kind: "percent", amount: 10 }, "x", 149)).toBe(15);
    expect(
      promoAmount(
        { kind: "dollars", amount: 25, offer: "gutter-cleaning" },
        "window-cleaning",
        200,
      ),
    ).toBe(0);
    // Over the limit (a typo): ignored.
    expect(promoAmount({ kind: "percent", amount: 90 }, "x", 200)).toBe(0);
  });

  it("uses the promotion that takes the most off, one per booking", () => {
    const deals = promoDeals([
      {
        id: "a",
        headline: "$20 off",
        ends: "2099-01-31",
        off: { kind: "dollars", amount: 20 },
      },
      {
        id: "b",
        headline: "15% off",
        ends: "2099-01-31",
        off: { kind: "percent", amount: 15 },
      },
      { id: "c", headline: "Just news", ends: "2099-01-31" },
    ]);
    expect(deals.map((d) => d.id)).toEqual(["a", "b"]);
    expect(bestPromo(deals, "gutter-cleaning", 100)?.deal.id).toBe("a");
    expect(bestPromo(deals, "gutter-cleaning", 200)?.amount).toBe(30);
    expect(bestPromo([], "gutter-cleaning", 200)).toBeNull();
  });
});
