import Link from "next/link";
import type { City } from "@/content/business";
import { isLivePath } from "@/lib/nav";
import { ArrowIcon } from "@/components/ui/icons";

/**
 * Clean list of confirmed cities grouped by region. Cities with a page link
 * to it; the rest are plain text. Renders nothing when there are no cities.
 */
export function CityList({ cities }: { cities: City[] }) {
  if (cities.length === 0) return null;
  const regions = [...new Set(cities.map((c) => c.region))];
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {regions.map((region) => (
        <div key={region}>
          <h3 className="text-2xl text-navy">{region}</h3>
          <ul className="mt-3 grid gap-2">
            {cities
              .filter((c) => c.region === region)
              .map((c) => {
                const href = `/service-area/${c.slug}`;
                return (
                  <li key={c.slug}>
                    {isLivePath(href) ? (
                      <Link
                        href={href}
                        className="group flex min-h-12 items-center justify-between rounded-md border-2 border-line bg-white px-4 text-lg text-navy no-underline transition-colors hover:border-navy hover:bg-navy hover:text-cream active:bg-navy active:text-cream"
                      >
                        <span>Gutter cleaning in {c.name}</span>
                        <ArrowIcon className="size-5 text-orange group-hover:text-orange-bright" />
                      </Link>
                    ) : (
                      <span className="flex min-h-12 items-center rounded-md border-2 border-line bg-white px-4 text-lg text-navy">
                        {c.name}
                      </span>
                    )}
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </div>
  );
}
