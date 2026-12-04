import Link from "next/link";
import { jobsOnline } from "@/lib/cta";
import { pricesVisible } from "@/lib/format";
import { dollars, fromPrice, getOffer, priceLines } from "@/lib/jobPrice";

/**
 * Price cards for a few offers from config/offers.ts, as on the pricing
 * page, for guides about what a job costs. Made for article text
 * (`prose-gg`), which styles the bullets. Nothing shows when prices are
 * hidden or none of the offers exist.
 */
export function OfferPrices({ ids }: { ids: string[] }) {
  if (!pricesVisible()) return null;
  const list = ids.map(getOffer).filter((o) => o !== undefined);
  if (list.length === 0) return null;
  const online = jobsOnline();
  return (
    <div className="grid gap-4">
      {list.map((o) => {
        const l = priceLines(o);
        return (
          <div
            key={o.id}
            className="rounded-card border-2 border-navy bg-white p-6"
          >
            <p className="flex flex-wrap items-baseline justify-between gap-x-4 font-display text-xl text-navy">
              <span>{o.name}</span>
              <span>From {dollars(fromPrice(o))}</span>
            </p>
            <p className="mt-2 text-muted">{o.includes}</p>
            {/* Article lists (prose-gg) add their own bullets. */}
            <ul className="mt-3 grid gap-1">
              {[...l.basis, ...l.extras, ...l.plans].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="mt-4">
              <Link
                href={online ? `/book?offer=${o.id}` : "/quote"}
                className="font-semibold underline"
              >
                {online ? "See your exact price and book" : "Get a quote"}
                <span className="sr-only">: {o.name.toLowerCase()}</span>
              </Link>
            </p>
          </div>
        );
      })}
    </div>
  );
}
