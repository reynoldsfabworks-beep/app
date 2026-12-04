import Link from "next/link";
import { enabledServices, handyman, type ServiceConfig } from "@config/services";
import { guardStartingPrice, pricesVisible } from "@/lib/format";
import { dollars, serviceFromPrice } from "@/lib/jobPrice";
import { ArrowIcon, ServiceIcon } from "@/components/ui/icons";

/** Starting price for a card, or null when the service has none on the site. */
function fromFor(slug: string): number | null {
  if (!pricesVisible()) return null;
  if (slug === "gutter-guard-installation") return guardStartingPrice();
  return serviceFromPrice(slug);
}

/**
 * One card per enabled service, plus a handyman card when asked for. `only`
 * picks and orders the services; `group` keeps one group or several; `wide`
 * fits four cards in a row on large screens.
 */
export function ServicesGrid({
  exclude,
  only,
  group,
  withHandyman = false,
  wide = false,
}: {
  exclude?: string;
  only?: string[];
  group?: ServiceConfig["group"] | ServiceConfig["group"][];
  withHandyman?: boolean;
  wide?: boolean;
}) {
  const groups = group === undefined ? null : Array.isArray(group) ? group : [group];
  const picked = only
    ? only.map((slug) => enabledServices.find((s) => s.slug === slug)).filter((s) => s !== undefined)
    : enabledServices;
  const services = [
    ...picked
      .filter((s) => s.slug !== exclude && (!groups || groups.includes(s.group)))
      .map((s) => ({ ...s, href: `/services/${s.slug}` })),
    ...(withHandyman && handyman.enabled ? [{ ...handyman, href: `/services#${handyman.slug}` }] : []),
  ];
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${wide ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {services.map((s) => (
        <li key={s.slug}>
          <Link
            href={s.href}
            className="group flex h-full flex-col rounded-card border border-line bg-white p-6 text-navy no-underline shadow-sm transition-shadow hover:shadow-md"
          >
            <span className="grid size-12 place-items-center rounded-xl bg-sky text-navy">
              <ServiceIcon name={s.icon} className="size-7" />
            </span>
            <span className="mt-5 font-display text-xl">{s.name}</span>
            <span className="mt-2 text-steel">{s.summary}</span>
            {fromFor(s.slug) !== null ? (
              <span className="mt-3 font-semibold">
                From {dollars(fromFor(s.slug) as number)}
              </span>
            ) : null}
            <span className="mt-auto flex items-center gap-1 pt-5 font-semibold group-hover:underline">
              Learn more <span className="sr-only">about {s.noun}</span>
              <ArrowIcon className="size-4" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
