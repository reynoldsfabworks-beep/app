import { describe, expect, it } from "vitest";
import { business } from "@config/business";
import { MIN_PASSWORD_LENGTH, bookingLive } from "@/lib/bookingStatus";
import {
  RESEND_TEST_FROM,
  canEmailCustomers,
  emailConfig,
  isEmailConfigured,
} from "@/lib/email";
import {
  MAX_REVIEWS,
  addReview,
  ownerReviews,
  removeReview,
  reviewMonth,
  reviewSchema,
  sortReviews,
  toPublic,
} from "@/lib/reviews";
import { memoryStore } from "@/lib/store";

const valid = {
  author: "Maria G.",
  city: "Fremont",
  rating: 5,
  body: "Showed up on time and cleaned every gutter.",
  date: "2026-11-02",
  source: "Google",
  confirm: true,
};

describe("email setup", () => {
  it("needs only the Resend key", () => {
    const c = emailConfig({ RESEND_API_KEY: "re_x" });
    expect(isEmailConfigured(c)).toBe(true);
    expect(c.to).toBe(business.email);
    expect(c.from).toBe(RESEND_TEST_FROM);
    expect(isEmailConfigured(emailConfig({}))).toBe(false);
  });

  it("emails customers only from a verified address", () => {
    expect(canEmailCustomers(emailConfig({ RESEND_API_KEY: "re_x" }))).toBe(
      false,
    );
    expect(
      canEmailCustomers(
        emailConfig({
          RESEND_API_KEY: "re_x",
          QUOTE_FROM_EMAIL: "Gutter Guys <quotes@thegutter-guys.com>",
        }),
      ),
    ).toBe(true);
  });

  it("booking goes live with the database, password and key alone", () => {
    const env = {
      KV_REST_API_URL: "https://example.upstash.io",
      KV_REST_API_TOKEN: "token",
      ADMIN_PASSWORD: "a".repeat(MIN_PASSWORD_LENGTH),
      RESEND_API_KEY: "re_x",
    };
    expect(bookingLive(env)).toBe(Boolean(business.booking?.enabled));
  });
});

describe("review form rules", () => {
  it("accepts a real review", () => {
    const r = reviewSchema.safeParse(valid);
    expect(r.success).toBe(true);
  });

  it("needs the owner to confirm the review is real and allowed", () => {
    const r = reviewSchema.safeParse({ ...valid, confirm: false });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path[0]).toBe("confirm");
  });

  it("refuses a future date, a bad rating and an unknown source", () => {
    for (const bad of [
      { date: "2999-01-01" },
      { date: "11/02/2026" },
      { rating: 0 },
      { rating: 6 },
      { rating: 4.5 },
      { source: "Made up" },
      { author: "  " },
      { body: "ok" },
    ]) {
      expect(
        reviewSchema.safeParse({ ...valid, ...bad }).success,
        JSON.stringify(bad),
      ).toBe(false);
    }
  });
});

describe("reviews against an in-memory database", () => {
  it("adds, lists newest first, and removes", async () => {
    const store = memoryStore();
    const input = reviewSchema.parse(valid);
    const a = await addReview(store, input, 1, `r_${"a".repeat(20)}`);
    const b = await addReview(
      store,
      { ...input, author: "Sam", date: "2026-11-20" },
      2,
      `r_${"b".repeat(20)}`,
    );
    expect(a.ok && b.ok).toBe(true);
    const list = await ownerReviews(store);
    expect(list.map((r) => r.author)).toEqual(["Sam", "Maria G."]);
    expect(toPublic(list[0])).not.toHaveProperty("addedAt");

    expect((await removeReview(store, "not-an-id")).ok).toBe(false);
    expect((await removeReview(store, `r_${"a".repeat(20)}`)).ok).toBe(true);
    expect((await ownerReviews(store)).map((r) => r.author)).toEqual(["Sam"]);
  });

  it("stops at the most reviews kept", async () => {
    const store = memoryStore();
    const input = reviewSchema.parse(valid);
    for (let i = 0; i < MAX_REVIEWS; i++)
      await addReview(store, input, i, `r_${String(i).padStart(20, "0")}`);
    expect(await addReview(store, input, 999)).toEqual({
      ok: false,
      error: "full",
    });
  });

  it("sorts same-day reviews by when they were added", () => {
    const sorted = sortReviews([
      { date: "2026-10-01", addedAt: 1, id: "x" },
      { date: "2026-10-01", addedAt: 5, id: "y" },
      { date: "2026-12-01", addedAt: 0, id: "z" },
    ]);
    expect(sorted.map((r) => r.id)).toEqual(["z", "y", "x"]);
    expect(reviewMonth("2026-10-01")).toBe("October 2026");
  });
});
