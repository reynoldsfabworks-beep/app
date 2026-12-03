import { business, MIN_LOCAL_NOTES, type Business, type City, type Region } from "@/content/business";

/** Cities the owner has confirmed. Unconfirmed cities are never shown. */
export function confirmedCities(b: Business = business): City[] {
  return b.cities.filter((c) => c.confirmed);
}

/** Confirmed cities with enough owner notes to make a genuinely useful page. */
export function cityPageCities(b: Business = business): City[] {
  return confirmedCities(b).filter((c) => c.localNotes.filter((n) => n.trim()).length >= MIN_LOCAL_NOTES);
}

export function getCityPage(slug: string, b: Business = business): City | undefined {
  return cityPageCities(b).find((c) => c.slug === slug);
}

/** Regions we actually serve, derived from confirmed cities. */
export function servedRegions(b: Business = business): Region[] {
  return [...new Set(confirmedCities(b).map((c) => c.region))];
}

export function formatList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export type AreaCheckResult =
  | { status: "served"; city: City }
  | { status: "unknown" }
  | { status: "invalid" };

/**
 * Checks an address or ZIP code against confirmed cities.
 * Matches a 5-digit ZIP first, then a confirmed city name in the text.
 * Never says "no": anything unmatched is "unknown" (we'll check by hand).
 */
export function checkServiceArea(input: string, b: Business = business): AreaCheckResult {
  const text = input.trim();
  if (text.length < 3) return { status: "invalid" };

  const cities = confirmedCities(b);
  const zip = text.match(/\b(\d{5})(?:-\d{4})?\b/)?.[1];
  if (zip) {
    const byZip = cities.find((c) => c.zips.includes(zip));
    if (byZip) return { status: "served", city: byZip };
  }

  const normalized = ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;
  const byName = cities.find((c) => normalized.includes(` ${c.name.toLowerCase()} `));
  if (byName) return { status: "served", city: byName };

  return { status: "unknown" };
}
