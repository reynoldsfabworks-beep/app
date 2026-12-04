import Link from "next/link";
import type { ServiceConfig } from "@config/services";
import { ArrowIcon, CheckIcon, ServiceIcon } from "@/components/ui/icons";
import { ctaFor, jobsOnline } from "@/lib/cta";
import { dollars } from "@/lib/jobPrice";
import { startingPriceFor } from "@/lib/startingPrice";

/**
 * One service shown as a section of its own: a short summary, its starting
 * price, what it covers, and links to book and to its page. Used for
 * windows, driveways and yard care on the services page.
 */
export function ServiceFeature({
  service,
  items,
}: {
  service: ServiceConfig;
  items: string[];
}) {
  const from = startingPriceFor(service.slug);
  const cta = ctaFor(service.slug);
  const priced = jobsOnline() && cta.href.startsWith("/book");
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
      <div>
        <span className="grid size-12 place-items-center rounded-xl bg-sky text-navy">
          <ServiceIcon name={service.icon} className="size-7" />
        </span>
        <p className="mt-5 font-display text-2xl text-navy">{service.name}</p>
        <p className="mt-2 text-lg">{service.summary}</p>
        {from !== null ? (
          <p className="mt-3 text-lg font-semibold">From {dollars(from)}</p>
        ) : null}
        <p className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          {priced ? (
            <Link
              href={cta.href}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-sky px-4 font-semibold text-navy no-underline hover:bg-sky-deep"
            >
              See my price
              <span className="sr-only"> for {service.noun}</span>
              <ArrowIcon className="size-4" />
            </Link>
          ) : null}
          <Link
            href={`/services/${service.slug}`}
            className="inline-flex items-center gap-1 font-semibold underline"
          >
            More about {service.noun}
            <ArrowIcon className="size-4" />
          </Link>
        </p>
      </div>
      {items.length > 0 ? (
        <ul className="grid gap-3 rounded-card bg-off-white p-6">
          {items.map((item) => (
            <li key={item} className="flex gap-3 text-lg">
              <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-sky">
                <CheckIcon className="size-4" />
              </span>
              {item}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
