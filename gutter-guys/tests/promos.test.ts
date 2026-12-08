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
