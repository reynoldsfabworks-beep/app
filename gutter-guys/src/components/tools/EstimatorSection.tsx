import { business } from "@config/business";
import { enabledServices } from "@config/services";
import { estimate } from "@/lib/estimate";
import { formatMoney, pricesArePlaceholders, pricesVisible } from "@/lib/format";
import { Estimator } from "./Estimator";

/** Server wrapper: passes config to the client estimator, limited to enabled add-ons. */
export function EstimatorTool() {
  const pricing = business.pricing;
  const addOnSlugs = Object.keys(pricing.addOns).filter((slug) => enabledServices.some((s) => s.slug === slug));
  return <Estimator pricing={pricing} addOnSlugs={addOnSlugs} showPrices={pricesVisible()} placeholder={pricesArePlaceholders()} />;
}

/**
 * Typical gutter cleaning ranges by home size and stories, computed from the
 * same config as the estimator. Renders nothing on the live site until real
 * prices are published.
 */
export function PriceTable() {
  if (!pricesVisible()) return null;
  const pricing = business.pricing;
  const stories = [1, 2, 3] as const;
  return (
    <div className="grid gap-3">
      <div className="table-wrap" role="region" aria-label="Typical gutter cleaning prices" tabIndex={0}>
        <table>
          <caption>Typical gutter cleaning prices by home size</caption>
          <thead>
            <tr>
              <th scope="col">Home size</th>
              {stories.map((s) => (
                <th key={s} scope="col">
                  {s === 3 ? "3+ stories" : `${s} ${s === 1 ? "story" : "stories"}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pricing.homeSizes.map((h) => (
              <tr key={h.id}>
                <th scope="row">{h.label}</th>
                {stories.map((s) => {
                  const r = estimate(pricing, { stories: s, size: { kind: "home", id: h.id }, addOns: {} });
                  return <td key={s}>{r ? `${formatMoney(r.total[0])} to ${formatMoney(r.total[1])}` : "Call"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pricesArePlaceholders() ? (
        <p className="rounded-md border-2 border-dashed border-navy bg-white px-4 py-2 text-sm font-semibold">
          Placeholder prices for testing. They are hidden on the live site until real prices are published.
        </p>
      ) : null}
    </div>
  );
}
