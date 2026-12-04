import { neighborDiscount, offers, referral } from "@config/offers";
import { CheckIcon } from "@/components/ui/icons";
import { jobsOnline } from "@/lib/cta";
import { dollars, sameVisitExtras } from "@/lib/jobPrice";
import { formatList } from "@/lib/format";

const pct = (factor: number) => `${Math.round((1 - factor) * 100)}%`;

/**
 * Short list of the ways to pay less, built from config/offers.ts so the
 * numbers always match the booking form. Hidden when booking is off.
 */
export function WaysToSave({
  className = "",
  sameVisit: showSameVisit = false,
}: {
  className?: string;
  /** Also list extras that cost less on the same visit (longer list). */
  sameVisit?: boolean;
}) {
  if (!jobsOnline()) return null;
  const items: string[] = [];
  for (const o of offers) {
    if (o.bundle && o.bundle.factor < 1)
      items.push(
        `${o.bundle.label}: ${o.name.toLowerCase()} with ${o.extras
          .filter((e) => o.bundle?.extras.includes(e.id))
          .map((e) => e.label.toLowerCase())
          .join(" and ")}, ${pct(o.bundle.factor)} off.`,
      );
  }
  // Extras that cost less on the same visit, e.g. windows with a gutter cleaning.
  const sameVisit = new Map<string, { price: string; jobs: string[] }>();
  for (const o of offers)
    for (const { name, price } of sameVisitExtras(o)) {
      const entry = sameVisit.get(name) ?? { price, jobs: [] };
      entry.jobs.push(o.name.toLowerCase());
      sameVisit.set(name, entry);
    }
  for (const [name, { price, jobs }] of showSameVisit ? sameVisit : [])
    items.push(
      `Same visit: ${name.toLowerCase()} for ${price} when added to ${formatList(jobs, "or")}.`,
    );
  const planFactors = offers
    .filter((o) => !o.planOnly)
    .flatMap((o) => o.plans ?? [])
    .map((p) => p.factor)
    .filter((f) => f < 1);
  if (planFactors.length > 0)
    items.push(
      `Repeat plans: up to ${pct(Math.min(...planFactors))} off each visit, and you can stop any time.`,
    );
  if (neighborDiscount > 0)
    items.push(
      `Neighbor deal: when a neighbor in your ZIP code books the same day with your link, you each get ${dollars(neighborDiscount)} off.`,
    );
  if (referral)
    items.push(
      `Friend referral: a friend who books with your link gets ${referral.friendPercent}% off, and you get ${referral.referrerPercent}% off your next job.`,
    );
  if (items.length === 0) return null;
  return (
    <ul className={`grid gap-2 ${className}`}>
      {items.map((t) => (
        <li key={t} className="flex gap-3">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sky text-navy">
            <CheckIcon className="size-4" />
          </span>
          {t}
        </li>
      ))}
    </ul>
  );
}
