import Link from "next/link";
import { business } from "@config/business";
import { jobsOnline } from "@/lib/cta";
import {
  formatList,
  formatMoney,
  guardStartingPrice,
  pricesVisible,
} from "@/lib/format";
import { dollars, fromPrice, offersFor, sameVisitExtras } from "@/lib/jobPrice";
import { workPromise } from "@/lib/workPromise";
import type { Offer } from "@config/offers";

type Row = {
  name: string;
  from: string;
  note: string;
  /** "Same visit: dryer vent cleaning for $99 and ..." */
  sameVisit?: string;
  href: string;
  cta: string;
};

/** "Same visit: dryer vent cleaning for $99 and ...", or undefined. */
function sameVisitLine(offer: Offer): string | undefined {
  const list = sameVisitExtras(offer).map(
    (e) => `${e.name.toLowerCase()} for ${e.price}`,
  );
  return list.length > 0
    ? `Add at the same visit: ${formatList(list)}.`
    : undefined;
}

/** The price lines for a service page; empty when prices are off or it has none. */
function priceRows(slug: string): Row[] {
  if (!pricesVisible()) return [];
  const online = jobsOnline();
  const book = (id: string) =>
    online ? `/book?offer=${id}` : `/quote?service=${slug}`;
  const cta = online ? "See your price and book" : "Get a quote";
  const rows: Row[] = offersFor(slug).map((o) => ({
    name: o.name,
    from: `From ${dollars(fromPrice(o))}`,
    note: o.blurb,
    sameVisit: sameVisitLine(o),
    href: book(o.id),
    cta,
  }));
  const addOn = business.pricing.addOns[slug];
  if (addOn)
    rows.push({
      name: addOn.label,
      from: `${formatMoney(addOn.price)} per ${addOn.unit}`,
      note: "Added to a gutter cleaning, at the same visit.",
      href: book("gutter-cleaning"),
      cta,
    });
  const guards =
    slug === "gutter-guard-installation" ? guardStartingPrice() : null;
  if (guards !== null)
    rows.push({
      name: "Gutter guards",
      from: `From ${formatMoney(guards)}`,
      note: business.pricing.guards?.note ?? "",
      href: `/quote?service=${slug}`,
      cta: "Send photos for a price",
    });
  return rows;
}

/** True when the service page shows a price box. */
export const hasServicePrice = (slug: string): boolean =>
  priceRows(slug).length > 0;

/**
 * Starting prices for one service page, from config/offers.ts (and the
 * gutter add-ons and guards in config/business.ts). Nothing shows when the
 * service has no set price.
 */
export function ServicePrice({ slug }: { slug: string }) {
  const rows = priceRows(slug);
  if (rows.length === 0) return null;
  const promise = workPromise(slug);
  return (
    <div className="rounded-card border-2 border-navy bg-white p-6">
      <h3 className="text-xl">What does it cost?</h3>
      <ul className="mt-4 grid gap-4">
        {rows.map((r) => (
          <li key={r.name}>
            <p className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="font-semibold">{r.name}</span>
              <span className="font-display text-xl text-navy">{r.from}</span>
            </p>
            {r.note ? <p className="mt-1 text-muted">{r.note}</p> : null}
            {r.sameVisit ? <p className="mt-1">{r.sameVisit}</p> : null}
            <p className="mt-1">
              <Link href={r.href} className="font-semibold underline">
                {r.cta}
                <span className="sr-only">: {r.name.toLowerCase()}</span>
              </Link>
            </p>
          </li>
        ))}
      </ul>
      {promise ? (
        <p className="mt-4 border-t border-line pt-4">
          <span className="font-semibold">{promise.short}.</span>{" "}
          {promise.detail}
        </p>
      ) : null}
    </div>
  );
}
