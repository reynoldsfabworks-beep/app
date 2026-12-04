import { business } from "@config/business";
import { estimate, guardEstimate } from "@/lib/estimate";
import {
  formatMoney,
  pricesArePlaceholders,
  pricesVisible,
} from "@/lib/format";

const copy = {
  cleaning: {
    label: "Typical gutter cleaning prices",
    caption: "Typical gutter cleaning prices by home size",
  },
  guards: {
    label: "Typical gutter guard prices",
    caption: "Typical gutter guard installation prices by home size",
  },
};

/**
 * Typical price ranges by home size and stories for a gutter cleaning or for
 * gutter guards, computed from the pricing in config/business.ts. Renders
 * nothing on the live site until real prices are published.
 */
export function PriceTable({
  kind = "cleaning",
}: {
  kind?: "cleaning" | "guards";
}) {
  if (!pricesVisible()) return null;
  const pricing = business.pricing;
  if (kind === "guards" && !pricing.guards) return null;
  const stories = [1, 2, 3] as const;
  const price = (s: (typeof stories)[number], id: string) =>
    kind === "guards"
      ? guardEstimate(pricing, { stories: s, size: { kind: "home", id } })
      : estimate(pricing, {
          stories: s,
          size: { kind: "home", id },
          addOns: {},
        });
  return (
    <div className="grid gap-3">
      <div
        className="table-wrap"
        role="region"
        aria-label={copy[kind].label}
        tabIndex={0}
      >
        <table>
          <caption>{copy[kind].caption}</caption>
          <thead>
            <tr>
              <th scope="col">Home size</th>
              {stories.map((s) => (
                <th key={s} scope="col">
                  {s === 3
                    ? "3+ stories"
                    : `${s} ${s === 1 ? "story" : "stories"}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pricing.homeSizes.map((h) => (
              <tr key={h.id}>
                <th scope="row">{h.label}</th>
                {stories.map((s) => {
                  const r = price(s, h.id);
                  return (
                    <td key={s}>
                      {r
                        ? `${formatMoney(r.total[0])} to ${formatMoney(r.total[1])}`
                        : "Call"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pricesArePlaceholders() ? (
        <p className="rounded-md border-2 border-dashed border-navy bg-white px-4 py-2 text-sm font-semibold">
          Placeholder prices for testing. They are hidden on the live site until
          real prices are published.
        </p>
      ) : null}
    </div>
  );
}
