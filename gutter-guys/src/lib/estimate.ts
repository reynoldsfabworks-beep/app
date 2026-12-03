import type { PriceRange, Pricing } from "@config/business";

export type Stories = 1 | 2 | 3;

export type EstimateInput = {
  stories: Stories;
  /** A home-size bracket id from pricing.homeSizes, or the home's exact square footage. */
  size: { kind: "home"; id: string } | { kind: "sqft"; sqft: number };
  /** Quantity per add-on slug. 0 or missing means not included. "home" add-ons use 1. */
  addOns: Record<string, number>;
};

export type EstimateLine = { label: string; range: PriceRange };

export type EstimateResult = {
  sqft: PriceRange;
  lines: EstimateLine[];
  total: PriceRange;
  /** True when the minimum job price lifted the total. */
  minimumApplied: boolean;
};

export const MIN_SQFT = 400;
export const MAX_SQFT = 10000;

const cents = (n: number) => Math.round(n * 100) / 100;

const roundDown5 = (n: number) => Math.floor(n / 5) * 5;
const roundUp5 = (n: number) => Math.ceil(n / 5) * 5;

/**
 * Price range for a gutter cleaning plus add-ons. Pure, so it runs the same
 * on the server and in the browser, and is easy to test.
 */
export function estimate(
  pricing: Pricing,
  input: EstimateInput,
): EstimateResult | null {
  let sqft: PriceRange;
  if (input.size.kind === "home") {
    const id = input.size.id;
    const bracket = pricing.homeSizes.find((h) => h.id === id);
    if (!bracket) return null;
    sqft = bracket.sqft;
  } else {
    const f = Math.round(input.size.sqft);
    if (!Number.isFinite(f) || f < MIN_SQFT || f > MAX_SQFT) return null;
    sqft = [f, f];
  }

  const rate = pricing.perSqFt[input.stories];
  if (!rate) return null;

  const lines: EstimateLine[] = [
    {
      label: "Gutter cleaning",
      range: [cents(sqft[0] * rate[0]), cents(sqft[1] * rate[1])],
    },
  ];

  for (const [slug, addOn] of Object.entries(pricing.addOns)) {
    const qty = Math.max(0, Math.floor(input.addOns[slug] ?? 0));
    if (qty === 0) continue;
    const count = addOn.unit === "home" ? 1 : qty;
    lines.push({
      label:
        addOn.unit === "downspout"
          ? `${addOn.label} (${count} downspout${count === 1 ? "" : "s"})`
          : addOn.label,
      range: [addOn.price[0] * count, addOn.price[1] * count],
    });
  }

  const rawMin = lines.reduce((sum, l) => sum + l.range[0], 0);
  const rawMax = lines.reduce((sum, l) => sum + l.range[1], 0);
  const min = Math.max(pricing.minimumJob, roundDown5(rawMin));
  const max = Math.max(pricing.minimumJob, roundUp5(rawMax));

  return {
    sqft,
    lines: lines.map((l) => ({
      label: l.label,
      range: [roundDown5(l.range[0]), roundUp5(l.range[1])],
    })),
    total: [min, max],
    minimumApplied: rawMin < pricing.minimumJob,
  };
}
