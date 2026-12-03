import Link from "next/link";
import { counties } from "@config/areas";
import { countyPath } from "@/lib/areas";
import { AreaPicker, type PickerCounty } from "./AreaPicker";

/** The picker plus a full, crawlable list of every county and city page. */
export function WhereWeWork({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const pickerData: PickerCounty[] = counties.map((c) => ({
    slug: c.slug,
    name: c.name,
    cities: c.cities.map((city) => ({ slug: city.slug, name: city.name })),
  }));

  const groups = [
    { id: "core", title: "Bay Area counties", items: counties.filter((c) => c.tier === "core") },
    { id: "nearby", title: "Nearby counties", items: counties.filter((c) => c.tier === "nearby") },
  ];

  return (
    <div className="grid gap-10">
      <AreaPicker counties={pickerData} />
      {groups.map((g) => (
        <div key={g.id}>
          <H className="text-xl">{g.title}</H>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((county) => (
              <li key={county.slug} className="rounded-card bg-white p-5 ring-1 ring-line">
                <Link href={countyPath(county)} className="font-display text-lg text-navy underline decoration-sky decoration-4 underline-offset-4 hover:decoration-navy">
                  {county.name}
                </Link>
                {county.cities.length > 0 ? (
                  <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                    {county.cities.map((city) => (
                      <li key={city.slug}>
                        <Link href={`${countyPath(county)}/${city.slug}`} className="text-steel underline-offset-4 hover:text-navy hover:underline">
                          {city.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
