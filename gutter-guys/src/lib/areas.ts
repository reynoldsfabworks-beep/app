import { counties, type AreaCity, type AreaCounty } from "@config/areas";

export type CityWithCounty = AreaCity & { county: AreaCounty };

export const countyPath = (county: Pick<AreaCounty, "slug">) => `/service-areas/${county.slug}`;
export const cityPath = (city: CityWithCounty) => `/service-areas/${city.county.slug}/${city.slug}`;

export function getCounty(slug: string): AreaCounty | undefined {
  return counties.find((c) => c.slug === slug);
}

export function allCities(): CityWithCounty[] {
  return counties.flatMap((county) => county.cities.map((city) => ({ ...city, county })));
}

export function getCity(countySlug: string, citySlug: string): CityWithCounty | undefined {
  const county = getCounty(countySlug);
  const city = county?.cities.find((c) => c.slug === citySlug);
  return county && city ? { ...city, county } : undefined;
}

/** Nearby listed cities for internal links (skips any that are no longer listed). */
export function nearbyCities(city: CityWithCounty): CityWithCounty[] {
  const cities = allCities();
  return city.nearby.map((slug) => cities.find((c) => c.slug === slug)).filter((c): c is CityWithCounty => Boolean(c));
}

/** Other counties in the same tier, for "nearby counties" links on county pages. */
export function siblingCounties(county: AreaCounty, max = 4): AreaCounty[] {
  return counties.filter((c) => c.tier === county.tier && c.slug !== county.slug).slice(0, max);
}
