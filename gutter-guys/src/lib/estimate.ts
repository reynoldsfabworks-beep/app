import type { PriceRange, Pricing } from "@config/business";

export type Stories = 1 | 2 | 3;

export type EstimateInput = {
  stories: Stories;
  /** A home-size bracket id from pricing.homeSizes, or a measured gutter length in feet. */
  size: { kind: "home"; id: string } | { kind: "feet"; feet: number };
  /** Quantity per add-on slug. 0 or missing means not included. "home" add-ons use 1. */
  addOns: Record<string, number>;
};

export type EstimateLine = { label: string; range: PriceRange };

export type EstimateResult = {
  feet: PriceRange;
  lines: EstimateLine[];
  total: PriceRange;
  /** True when the minimum job price lifted the total. */
  minimumApplied: boolean;
};

export const MIN_FEET = 20;
export const MAX_FEET = 1000;

const roundDown5 = (n: number) => Math.floor(n / 5) * 5;
const roundUp5 = (n: number) => Math.ceil(n / 5) * 5;

/**
 * Price range for a gutter cleaning plus add-ons. Pure, so it runs the same
 * on the server and in the browser, and is easy to test.
 */
export function estimate(pricing: Pricing, input: EstimateInput): EstimateResult | null {
  let feet: PriceRange;
  if (input.size.kind === "home") {
    const id = input.size.id;
    const bracket = pricing.homeSizes.find((h) => h.id === id);
    if (!bracket) return null;
    feet = bracket.feet;
  } else {
    const f = Math.round(input.size.feet);
    if (!Number.isFinite(f) || f < MIN_FEET || f > MAX_FEET) return null;
    feet = [f, f];
  }

  const rate = pricing.perFoot[input.stories];
  if (!rate) return null;

  const lines: EstimateLine[] = [
    { label: "Gutter cleaning", range: [feet[0] * rate[0], feet[1] * rate[1]] },
  ];

  for (const [slug, addOn] of Object.entries(pricing.addOns)) {
    const qty = Math.max(0, Math.floor(input.addOns[slug] ?? 0));
    if (qty === 0) continue;
    const count = addOn.unit === "home" ? 1 : qty;
    lines.push({
      label: addOn.unit === "downspout" ? `${addOn.label} (${count} downspout${count === 1 ? "" : "s"})` : addOn.label,
      range: [addOn.price[0] * count, addOn.price[1] * count],
    });
  }

  const rawMin = lines.reduce((sum, l) => sum + l.range[0], 0);
  const rawMax = lines.reduce((sum, l) => sum + l.range[1], 0);
  const min = Math.max(pricing.minimumJob, roundDown5(rawMin));
  const max = Math.max(pricing.minimumJob, roundUp5(rawMax));

  return {
    feet,
    lines: lines.map((l) => ({ label: l.label, range: [roundDown5(l.range[0]), roundUp5(l.range[1])] })),
    total: [min, max],
    minimumApplied: rawMin < pricing.minimumJob,
  };
}
