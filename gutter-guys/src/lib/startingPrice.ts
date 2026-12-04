import { guardStartingPrice, pricesVisible } from "./format";
import { serviceFromPrice } from "./jobPrice";

/** The "From $X" price for a service, or null when it has none on the site. */
export function startingPriceFor(slug: string): number | null {
  if (!pricesVisible()) return null;
  if (slug === "gutter-guard-installation") return guardStartingPrice();
  return serviceFromPrice(slug);
}
