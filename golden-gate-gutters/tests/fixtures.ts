import { business, type Business } from "@/content/business";

/** A copy of the real business with Fremont and Newark confirmed, for testing confirmed-city behavior. */
export function withConfirmedCities(overrides: Partial<Business> = {}): Business {
  return {
    ...business,
    cities: business.cities.map((c) =>
      c.slug === "fremont"
        ? { ...c, confirmed: true, localNotes: ["Note one about Fremont homes.", "Note two about Fremont trees."] }
        : c.slug === "newark"
          ? { ...c, confirmed: true, localNotes: ["Only one note."] }
          : c,
    ),
    ...overrides,
  };
}

export const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
