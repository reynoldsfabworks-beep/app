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

/** The square footage range for a size bracket or an exact size. */
function resolveSqft(
  pricing: Pricing,
  size: EstimateInput["size"],
): PriceRange | null {
  if (size.kind === "home") {
    const id = size.id;
    return pricing.homeSizes.find((h) => h.id === id)?.sqft ?? null;
  }
  const f = Math.round(size.sqft);
  if (!Number.isFinite(f) || f < MIN_SQFT || f > MAX_SQFT) return null;
  return [f, f];
}

// An exact size gives one exact price (to the dollar); a size bracket gives
// a range rounded out to $5.
const round = ([lo, hi]: PriceRange): PriceRange =>
  lo === hi ? [Math.round(lo), Math.round(hi)] : [roundDown5(lo), roundUp5(hi)];

/**
 * Price range for a gutter cleaning plus add-ons. Pure, so it runs the same
 * on the server and in the browser, and is easy to test.
 */
export function estimate(
  pricing: Pricing,
  input: EstimateInput,
): EstimateResult | null {
  const sqft = resolveSqft(pricing, input.size);
  if (!sqft) return null;

  const rate = pricing.perSqFt[input.stories];
  if (!rate) return null;

  const lines: EstimateLine[] = [
    {
      label: "Gutter cleaning",
      range: [cents(sqft[0] * rate), cents(sqft[1] * rate)],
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
      range: [addOn.price * count, addOn.price * count],
    });
  }

  const rawMin = lines.reduce((sum, l) => sum + l.range[0], 0);
  const rawMax = lines.reduce((sum, l) => sum + l.range[1], 0);
  const [lo, hi] = round([rawMin, rawMax]);
  const min = Math.max(pricing.minimumJob, lo);
  const max = Math.max(pricing.minimumJob, hi);

  return {
    sqft,
    lines: lines.map((l) => ({ label: l.label, range: round(l.range) })),
    total: [min, max],
    minimumApplied: rawMin < pricing.minimumJob,
  };
}

/**
 * Price range for gutter guard installation (cleaning included), or null
 * when guards are not priced online.
 */
export function guardEstimate(
  pricing: Pricing,
  input: Omit<EstimateInput, "addOns">,
): EstimateResult | null {
  const guards = pricing.guards;
  if (!guards) return null;
  const sqft = resolveSqft(pricing, input.size);
  const rate = guards.perSqFt[input.stories];
  if (!sqft || !rate) return null;

  const raw: PriceRange = [cents(sqft[0] * rate), cents(sqft[1] * rate)];
  const [lo, hi] = round(raw);
  return {
    sqft,
    lines: [{ label: "Gutter guards, with a cleaning first", range: [lo, hi] }],
    total: [Math.max(guards.minimumJob, lo), Math.max(guards.minimumJob, hi)],
    minimumApplied: raw[0] < guards.minimumJob,
  };
}
