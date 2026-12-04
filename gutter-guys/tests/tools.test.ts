import { describe, expect, it } from "vitest";
import { business, type Pricing } from "@config/business";
import { estimate } from "@/lib/estimate";
import { inputFromParams, summarizeInput } from "@/lib/estimateParams";
import { formatHours } from "@/lib/hours";
import { formatList, pricesVisible } from "@/lib/format";
import {
  checkPhotos,
  fieldsFromFormData,
  isSpam,
  quoteSchema,
} from "@/lib/quoteSchema";
import { createRateLimiter } from "@/lib/rateLimit";
import { formatQuoteEmail } from "@/lib/email";
import { seasonForMonth } from "@/content/checklist";
import { getFaqs } from "@/content/faq";

const pricing: Pricing = {
  published: true,
  minimumJob: 150,
  perSqFt: { 1: 0.1, 2: 0.2, 3: 0.3 },
  homeSizes: [{ id: "m", label: "Medium", sqft: [1000, 2000] }],
  addOns: {
    "downspout-flushing": {
      label: "Downspout flushing",
      unit: "downspout",
      price: 10,
      defaultQty: 4,
    },
    "roof-edge-debris-removal": {
      label: "Roof edge",
      unit: "home",
      price: 50,
    },
  },
  quotedOnSite: [],
};

describe("estimate", () => {
  it("multiplies the home's square feet by the rate for the stories", () => {
    const r = estimate(pricing, {
      stories: 2,
      size: { kind: "home", id: "m" },
      addOns: {},
    });
    // 1,000 to 2,000 sq ft at $0.20
    expect(r?.total).toEqual([200, 400]);
  });

  it("applies the minimum job price", () => {
    const r = estimate(pricing, {
      stories: 1,
      size: { kind: "sqft", sqft: 500 },
      addOns: {},
    });
    expect(r?.total).toEqual([150, 150]);
    expect(r?.minimumApplied).toBe(true);
  });

  it("adds per-downspout and per-home add-ons and rounds to $5", () => {
    const r = estimate(pricing, {
      stories: 1,
      size: { kind: "sqft", sqft: 1510 },
      addOns: { "downspout-flushing": 3, "roof-edge-debris-removal": 1 },
    });
    // An exact size gives one price: 151 cleaning + 30 downspouts + 50 roof
    expect(r?.total).toEqual([231, 231]);
    expect(r?.lines).toHaveLength(3);
  });

  it("rejects bad input", () => {
    expect(
      estimate(pricing, {
        stories: 1,
        size: { kind: "sqft", sqft: 5 },
        addOns: {},
      }),
    ).toBeNull();
    expect(
      estimate(pricing, {
        stories: 1,
        size: { kind: "home", id: "nope" },
        addOns: {},
      }),
    ).toBeNull();
  });

  it("works with the real config", () => {
    for (const h of business.pricing.homeSizes) {
      for (const s of [1, 2, 3] as const) {
        const r = estimate(business.pricing, {
          stories: s,
          size: { kind: "home", id: h.id },
          addOns: {},
        });
        expect(r && r.total[0] <= r.total[1]).toBe(true);
      }
    }
  });

  it("reads the estimator's query string and summarizes it for the quote form", () => {
    const params = new URLSearchParams(
      "stories=2&size=m&addon-downspout-flushing=on&qty-downspout-flushing=6",
    );
    const input = inputFromParams(pricing, params);
    expect(input).toEqual({
      stories: 2,
      size: { kind: "home", id: "m" },
      addOns: { "downspout-flushing": 6 },
    });
    expect(summarizeInput(pricing, input!)).toBe(
      "2 stories, Medium, downspout flushing (6)",
    );
    expect(
      inputFromParams(pricing, new URLSearchParams("stories=9&size=m")),
    ).toBeNull();
    const exact = inputFromParams(
      pricing,
      new URLSearchParams("stories=1&size=sqft&sqft=1850"),
    );
    expect(exact?.size).toEqual({ kind: "sqft", sqft: 1850 });
    expect(summarizeInput(pricing, exact!)).toBe("1 story, about 1,850 sq ft");
  });
});

describe("prices on the live site", () => {
  it("are hidden in production until published", () => {
    expect(pricesVisible({ VERCEL_ENV: "production" })).toBe(
      business.pricing.published,
    );
    expect(pricesVisible({ VERCEL_ENV: "preview" })).toBe(true);
  });
});

describe("quote form validation", () => {
  const valid = {
    name: "Pat",
    phone: "(510) 555-0100",
    email: "",
    location: "Fremont",
    consent: "yes",
    service: "gutter-cleaning",
    message: "",
    company: "",
    estimate: "",
    source: "test",
  };

  it("accepts a phone-only request", () => {
    expect(quoteSchema.safeParse(valid).success).toBe(true);
  });

  it("accepts an email-only request", () => {
    expect(
      quoteSchema.safeParse({ ...valid, phone: "", email: "pat@example.com" })
        .success,
    ).toBe(true);
  });

  it("records the consent and its time in the email", () => {
    const parsed = quoteSchema.parse(valid);
    const { text } = formatQuoteEmail(
      parsed,
      0,
      new Date("2026-12-03T18:00:00Z"),
    );
    expect(text).toContain(
      "Consent:  agreed to be contacted about this request (2026-12-03T18:00:00.000Z)",
    );
    expect(text).toContain("Location: Fremont");
  });

  it("needs the contact consent box ticked", () => {
    expect(quoteSchema.safeParse({ ...valid, consent: "" }).success).toBe(
      false,
    );
    expect(quoteSchema.safeParse({ ...valid, consent: "on" }).success).toBe(
      false,
    );
  });

  it("accepts handyman requests", () => {
    expect(
      quoteSchema.safeParse({ ...valid, service: "handyman" }).success,
    ).toBe(true);
  });

  it("reports a missing phone and email along with other problems", () => {
    const r = quoteSchema.safeParse({
      ...valid,
      phone: "",
      name: "",
      consent: "",
    });
    expect(r.success).toBe(false);
    const paths = r.error!.issues.map((i) => i.path[0]);
    expect(paths).toEqual(expect.arrayContaining(["name", "consent", "phone"]));
  });

  it("needs a phone or an email", () => {
    const r = quoteSchema.safeParse({ ...valid, phone: "" });
    expect(r.success).toBe(false);
  });

  it("rejects bad phone numbers, bad emails, unknown services and missing names", () => {
    expect(quoteSchema.safeParse({ ...valid, phone: "123" }).success).toBe(
      false,
    );
    expect(quoteSchema.safeParse({ ...valid, email: "nope" }).success).toBe(
      false,
    );
    expect(
      quoteSchema.safeParse({ ...valid, service: "roofing" }).success,
    ).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, name: " " }).success).toBe(false);
  });

  it("reads form data and flags the honeypot", () => {
    const fd = new FormData();
    fd.set("name", "Bot");
    fd.set("company", "Spam Inc");
    const fields = fieldsFromFormData(fd);
    expect(fields.phone).toBe("");
    expect(isSpam(fields)).toBe(true);
  });

  it("limits photo count, type and size", () => {
    const img = (bytes: number, type = "image/jpeg") =>
      new File([new Uint8Array(bytes)], "p.jpg", { type });
    expect(checkPhotos([img(1000)]).ok).toBe(true);
    expect(checkPhotos([img(10), img(10), img(10), img(10)]).ok).toBe(false);
    expect(checkPhotos([img(10, "application/pdf")]).ok).toBe(false);
    expect(checkPhotos([img(5 * 1024 * 1024)]).ok).toBe(false);
    expect(checkPhotos([new File([], "empty"), "text"]).ok).toBe(true);
  });
});

describe("rate limiter", () => {
  it("blocks after the limit and frees up after the window", () => {
    const check = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(check("ip", 0).ok).toBe(true);
    expect(check("ip", 10).ok).toBe(true);
    const blocked = check("ip", 20);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(1);
    expect(check("ip", 1500).ok).toBe(true);
  });
});

describe("helpers", () => {
  it("formats lists and hours", () => {
    expect(formatList(["a", "b", "c"])).toBe("a, b and c");
    expect(
      formatHours([
        {
          days: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: "07:00",
          closes: "18:00",
        },
      ]),
    ).toBe("Monday to Saturday, 7 AM to 6 PM");
  });

  it("says open 24 hours when every day runs midnight to midnight", () => {
    const week = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ] as const;
    expect(
      formatHours([{ days: [...week], opens: "00:00", closes: "23:59" }]),
    ).toBe("Open 24 hours, 7 days a week");
    expect(
      formatHours([
        { days: [...week.slice(0, 6)], opens: "00:00", closes: "23:59" },
      ]),
    ).toBe("Monday to Saturday, 12 AM to 11:59 PM");
  });

  it("maps months to checklist seasons", () => {
    expect(seasonForMonth(12).id).toBe("winter");
    expect(seasonForMonth(10).id).toBe("fall");
    expect(seasonForMonth(4).id).toBe("spring");
    expect(seasonForMonth(7).id).toBe("summer");
  });

  it("only includes license and hours FAQs when those facts exist", () => {
    const ids = getFaqs().map((f) => f.id);
    expect(ids.includes("license")).toBe(
      Boolean(business.license || business.insurance),
    );
    expect(ids.includes("hours")).toBe(Boolean(business.hours?.length));
  });

  it("never asks about a license that is not filled in", () => {
    const faq = getFaqs().find((f) => f.id === "license");
    if (!business.license && faq) expect(faq.question).not.toMatch(/license/i);
  });
});

describe("analytics URLs", async () => {
  const { withoutQuery } = await import("@/lib/analytics");
  it("drops the query string and fragment", () => {
    expect(
      withoutQuery({
        type: "pageview",
        url: "https://x.test/quote?location=94560&service=a#top",
      }).url,
    ).toBe("https://x.test/quote");
    expect(
      withoutQuery({ type: "pageview", url: "https://x.test/faq#cost" }).url,
    ).toBe("https://x.test/faq");
    const plain = { type: "pageview", url: "https://x.test/" };
    expect(withoutQuery(plain)).toBe(plain);
  });
});
