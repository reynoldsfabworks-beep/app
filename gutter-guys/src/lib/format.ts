import { business, type PriceRange } from "@config/business";

/** "a, b and c" */
export function formatList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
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

/**
 * The registered name, with "doing business as" only when it differs from
 * the brand: "Gutter Guys LLC", or "Reynolds Home Services LLC, doing
 * business as Gutter Guys". The brand name alone when none is set.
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
