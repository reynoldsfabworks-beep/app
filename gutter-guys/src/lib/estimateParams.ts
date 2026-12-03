import type { Pricing } from "@config/business";
import {
  MAX_SQFT,
  MIN_SQFT,
  type EstimateInput,
  type Stories,
} from "./estimate";

/**
 * The estimator is a plain GET form that targets /quote, so it works without
 * JavaScript. These helpers turn its query string into an estimate input and
 * a one-line summary that the quote form carries along.
 */
export function inputFromParams(
  pricing: Pricing,
  params: URLSearchParams,
): EstimateInput | null {
  const stories = Number(params.get("stories"));
  if (stories !== 1 && stories !== 2 && stories !== 3) return null;

  const sqft = Number(params.get("sqft"));
  const sizeId = params.get("size") ?? "";
  let size: EstimateInput["size"] | null = null;
  if (
    sizeId === "sqft" &&
    Number.isFinite(sqft) &&
    sqft >= MIN_SQFT &&
    sqft <= MAX_SQFT
  )
    size = { kind: "sqft", sqft };
  else if (pricing.homeSizes.some((h) => h.id === sizeId))
    size = { kind: "home", id: sizeId };
  if (!size) return null;

  const addOns: Record<string, number> = {};
  for (const [slug, addOn] of Object.entries(pricing.addOns)) {
    if (params.get(`addon-${slug}`) !== "on") continue;
    const qty =
      addOn.unit === "downspout"
        ? Number(params.get(`qty-${slug}`) ?? addOn.defaultQty ?? 1)
        : 1;
    addOns[slug] = Number.isFinite(qty)
      ? Math.min(Math.max(1, Math.floor(qty)), 30)
      : 1;
  }
  return { stories: stories as Stories, size, addOns };
}

export function summarizeInput(pricing: Pricing, input: EstimateInput): string {
  const parts = [
    `${input.stories} ${input.stories === 1 ? "story" : "stories"}`,
  ];
  if (input.size.kind === "sqft")
    parts.push(`about ${input.size.sqft.toLocaleString("en-US")} sq ft`);
  else {
    const id = input.size.id;
    parts.push(pricing.homeSizes.find((h) => h.id === id)?.label ?? id);
  }
  for (const [slug, qty] of Object.entries(input.addOns)) {
    const addOn = pricing.addOns[slug];
    if (!addOn || qty <= 0) continue;
    parts.push(
      addOn.unit === "downspout"
        ? `${addOn.label.toLowerCase()} (${qty})`
        : addOn.label.toLowerCase(),
    );
  }
  return parts.join(", ");
}
