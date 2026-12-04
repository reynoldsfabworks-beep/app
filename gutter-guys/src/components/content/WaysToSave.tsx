import { neighborDiscount, offers } from "@config/offers";
import { CheckIcon } from "@/components/ui/icons";
import { jobsOnline } from "@/lib/cta";
import { dollars } from "@/lib/jobPrice";

const pct = (factor: number) => `${Math.round((1 - factor) * 100)}%`;

/**
 * Short list of the ways to pay less, built from config/offers.ts so the
 * numbers always match the booking form. Hidden when booking is off.
 */
export function WaysToSave({ className = "" }: { className?: string }) {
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
