import { business, type PriceRange } from "@config/business";
import { enabledServices } from "@config/services";
import { guardEstimate } from "@/lib/estimate";

/** "a, b and c" */
export function formatList(items: string[], word = "and"): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${word} ${items[items.length - 1]}`;
}

export function formatMoney(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

export function formatRange([min, max]: PriceRange): string {
  return min === max
    ? formatMoney(min)
    : `${formatMoney(min)} to ${formatMoney(max)}`;
}

/**
 * Prices show when the owner has published them, and on every non-production
 * build (local, preview) so the tools can be checked with placeholder numbers.
 */
export function pricesVisible(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return business.pricing.published || env.VERCEL_ENV !== "production";
}

/** True when the numbers on screen are the TODO placeholders, not real prices. */
export function pricesArePlaceholders(): boolean {
  return !business.pricing.published;
}

export function startingPrice(): number {
  return business.pricing.minimumJob;
}

/** "$0.11", a per-square-foot rate to the cent. */
export function formatRate(n: number): string {
  return `$${n.toFixed(2)}`;
}

/**
 * "$0.11 per square foot of the home for one story, $0.13 for two and $0.16
 * for three or more"
 */
export function rateLine(perSqFt: Record<1 | 2 | 3, number>): string {
  return `${formatRate(perSqFt[1])} per square foot of the home for one story, ${formatRate(perSqFt[2])} for two and ${formatRate(perSqFt[3])} for three or more`;
}

/**
 * The lowest gutter guard price in the price table (the smallest home size,
 * one story), when guards are offered and priced on the site and prices are
 * showing; otherwise null. The table, not the minimum job, so "starts at"
 * matches what a whole home really costs.
 */
export function guardStartingPrice(): number | null {
  const pricing = business.pricing;
  if (!pricing.guards || !pricesVisible()) return null;
  const offered = enabledServices.some(
    (s) => s.slug === "gutter-guard-installation",
  );
  if (!offered) return null;
  const prices = pricing.homeSizes.flatMap((h) =>
    ([1, 2, 3] as const).map(
      (stories) =>
        guardEstimate(pricing, { stories, size: { kind: "home", id: h.id } })
          ?.total[0] ?? Infinity,
    ),
  );
  const lowest = Math.min(...prices);
  return Number.isFinite(lowest) ? lowest : null;
}

/**
 * The registered name, with "doing business as" only when it differs from
 * the brand: "Gutter Guys LLC", or "Reynolds Fabworks LLC, doing business
 * as Gutter Guys". The brand name alone when none is set.
 */
export function legalNameLine(): string {
  const legal = business.legalName;
  if (!legal) return business.name;
  return legal.toLowerCase().startsWith(business.name.toLowerCase())
    ? legal
    : `${legal}, doing business as ${business.name}`;
}

/** Upper-cases the first letter of a sentence. */
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Get a free quote" when quotes are free, otherwise "Get a quote". */
export const quoteLabel = business.freeQuotes
  ? "Get a free quote"
  : "Get a quote";
