import { describe, expect, it } from "vitest";
import { isSpam, quoteSchema } from "@/lib/quoteSchema";
import { formatQuoteEmail, isEmailConfigured } from "@/lib/email";
import { createRateLimiter } from "@/lib/rateLimit";

const valid = {
  location: "94538",
  homeType: "two-story",
  homeSize: "medium",
  timing: "before-rain",
  name: "Pat Homeowner",
  phone: "(510) 555-0100",
  email: "",
  notes: "",
  company: "",
};

describe("quote validation", () => {
  it("accepts a complete request", () => {
    expect(quoteSchema.safeParse(valid).success).toBe(true);
  });

  it("requires a phone number or an email", () => {
    const r = quoteSchema.safeParse({ ...valid, phone: "", email: "" });
    expect(r.success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, phone: "", email: "pat@example.com" }).success).toBe(true);
  });

  it("rejects a bad email and a bad phone", () => {
    expect(quoteSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, phone: "call me" }).success).toBe(false);
  });

  it("rejects unknown option values", () => {
    expect(quoteSchema.safeParse({ ...valid, homeType: "castle" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, timing: undefined }).success).toBe(false);
  });

  it("rejects a too-short location", () => {
    expect(quoteSchema.safeParse({ ...valid, location: "9" }).success).toBe(false);
  });

  it("detects the honeypot", () => {
    expect(isSpam({ company: "" })).toBe(false);
    expect(isSpam({ company: "Acme SEO" })).toBe(true);
  });
});

describe("quote email", () => {
  it("includes every field in plain text, with no prices", () => {
    const data = quoteSchema.parse({ ...valid, notes: "Dog in the yard" });
    const { subject, text } = formatQuoteEmail(data);
    expect(subject).toContain("Pat Homeowner");
    for (const s of ["94538", "Two story", "Medium home", "Before the rainy season", "(510) 555-0100", "Dog in the yard"]) {
      expect(text).toContain(s);
    }
    expect(text).not.toMatch(/\$/);
  });

  it("needs all three env values to send", () => {
    expect(isEmailConfigured({ apiKey: "k", to: "a@b.c" })).toBe(false);
    expect(isEmailConfigured({ apiKey: "k", to: "a@b.c", from: "x@y.z" })).toBe(true);
  });
});

describe("rate limiter", () => {
  it("allows the limit, then blocks until the window passes", () => {
    const check = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(check("ip", 0).ok).toBe(true);
    expect(check("ip", 100).ok).toBe(true);
    const blocked = check("ip", 200);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(check("other-ip", 200).ok).toBe(true);
    expect(check("ip", 1101).ok).toBe(true);
  });
});
