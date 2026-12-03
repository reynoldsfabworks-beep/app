"use client";

import { useId, useState } from "react";
import type { Pricing } from "@config/business";
import {
  estimate,
  MAX_SQFT,
  MIN_SQFT,
  type EstimateInput,
  type Stories,
} from "@/lib/estimate";
import { trackEvent } from "@/lib/analytics";

type EstimatorProps = {
  pricing: Pricing;
  /** Only add-ons whose service is enabled. */
  addOnSlugs: string[];
  /** False on the live site until real prices are published: the tool then collects details for a quote. */
  showPrices: boolean;
  placeholder: boolean;
};

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/**
 * Instant estimate. A plain GET form to /quote, so without JavaScript the
 * answers still carry over to the quote form. With JavaScript, the price
 * range updates as you answer.
 */
export function Estimator({
  pricing,
  addOnSlugs,
  showPrices,
  placeholder,
}: EstimatorProps) {
  const uid = useId();
  const [stories, setStories] = useState<Stories>(1);
  const [size, setSize] = useState<string>(
    pricing.homeSizes[1]?.id ?? pricing.homeSizes[0]?.id ?? "sqft",
  );
  const [sqft, setSqft] = useState("");
  const [addOns, setAddOns] = useState<Record<string, number>>({});

  const input: EstimateInput = {
    stories,
    size:
      size === "sqft"
        ? { kind: "sqft", sqft: Number(sqft) }
        : { kind: "home", id: size },
    addOns,
  };
  const result = estimate(pricing, input);
  const sqftInvalid = size === "sqft" && sqft !== "" && !result;

  const toggleAddOn = (slug: string, on: boolean) =>
    setAddOns((a) => ({
      ...a,
      [slug]: on ? (pricing.addOns[slug].defaultQty ?? 1) : 0,
    }));

  return (
    <form
      action="/quote"
      method="get"
      className="grid gap-8 rounded-card bg-white p-5 shadow-sm ring-1 ring-line sm:p-8 lg:grid-cols-[1.2fr_1fr]"
      onSubmit={() =>
        trackEvent({
          name: "Estimate Requested",
          props: {
            stories,
            addOns: Object.values(addOns).filter((q) => q > 0).length,
          },
        })
      }
    >
      <input type="hidden" name="service" value="gutter-cleaning" />
      <div className="grid gap-7">
        <fieldset>
          <legend className="font-display text-lg">
            1. How many stories is your home?
          </legend>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {([1, 2, 3] as const).map((n) => (
              <label
                key={n}
                className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg border-2 border-line px-3 font-semibold has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-navy"
              >
                <input
                  type="radio"
                  name="stories"
                  value={n}
                  checked={stories === n}
                  onChange={() => setStories(n)}
                  className="sr-only"
                />
                {n === 3 ? "3+" : n} {n === 1 ? "story" : "stories"}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor={`${uid}-size`} className="font-display text-lg">
            2. How big is your home?
          </label>
          <select
            id={`${uid}-size`}
            name="size"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="mt-3 block min-h-12 w-full rounded-lg border-2 border-line bg-white px-3 text-base"
          >
            {pricing.homeSizes.map((h) => (
              <option key={h.id} value={h.id}>
                {h.label}
              </option>
            ))}
            <option value="sqft">I know my exact square footage</option>
          </select>
          {size === "sqft" ? (
            <div className="mt-3">
              <label htmlFor={`${uid}-sqft`} className="font-semibold">
                Home size (square feet)
              </label>
              <input
                id={`${uid}-sqft`}
                name="sqft"
                type="number"
                inputMode="numeric"
                min={MIN_SQFT}
                max={MAX_SQFT}
                value={sqft}
                onChange={(e) => setSqft(e.target.value)}
                aria-invalid={sqftInvalid || undefined}
                aria-describedby={`${uid}-sqft-hint`}
                className="mt-2 block min-h-12 w-40 rounded-lg border-2 border-line px-3 text-base aria-invalid:border-red-700"
              />
              <p
                id={`${uid}-sqft-hint`}
                className={`mt-1 text-sm ${sqftInvalid ? "text-red-800" : "text-steel"}`}
              >
                Between {MIN_SQFT.toLocaleString("en-US")} and{" "}
                {MAX_SQFT.toLocaleString("en-US")}. Use the living area from a
                listing or tax record.
              </p>
            </div>
          ) : null}
        </div>

        {addOnSlugs.length > 0 ? (
          <fieldset>
            <legend className="font-display text-lg">3. Anything else?</legend>
            <div className="mt-3 grid gap-3">
              {addOnSlugs.map((slug) => {
                const a = pricing.addOns[slug];
                const qty = addOns[slug] ?? 0;
                return (
                  <div key={slug} className="flex flex-wrap items-center gap-3">
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
                      <input
                        type="checkbox"
                        name={`addon-${slug}`}
                        checked={qty > 0}
                        onChange={(e) => toggleAddOn(slug, e.target.checked)}
                        className="size-5 accent-navy"
                      />
                      {a.label}
                    </label>
                    {a.unit === "downspout" && qty > 0 ? (
                      <label className="flex items-center gap-2 text-steel">
                        <span>Downspouts</span>
                        <input
                          type="number"
                          name={`qty-${slug}`}
                          min={1}
                          max={30}
                          value={qty}
                          onChange={(e) =>
                            setAddOns((s) => ({
                              ...s,
                              [slug]: Math.max(
                                1,
                                Math.min(30, Number(e.target.value) || 1),
                              ),
                            }))
                          }
                          className="min-h-11 w-20 rounded-lg border-2 border-line px-2 text-base text-navy"
                        />
                      </label>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </fieldset>
        ) : null}
      </div>

      <div
        className="surface-dark flex flex-col rounded-card bg-navy p-6 text-white"
        aria-live="polite"
      >
        {showPrices ? (
          <>
            <p className="text-sm font-semibold tracking-[0.14em] text-steel-light uppercase">
              Estimated range
            </p>
            {result ? (
              <>
                <p className="mt-2 font-display text-4xl text-sky sm:text-5xl">
                  {money(result.total[0])}
                  <span className="text-white"> to </span>
                  {money(result.total[1])}
                </p>
                <ul className="mt-5 grid gap-2 text-steel-light">
                  {result.lines.map((l) => (
                    <li key={l.label} className="flex justify-between gap-4">
                      <span>{l.label}</span>
                      <span className="whitespace-nowrap text-white">
                        {money(l.range[0])} to {money(l.range[1])}
                      </span>
                    </li>
                  ))}
                </ul>
                {result.minimumApplied ? (
                  <p className="mt-3 text-sm text-steel-light">
                    Includes our minimum job price of{" "}
                    {money(pricing.minimumJob)}.
                  </p>
                ) : null}
              </>
            ) : (
              <p className="mt-2 text-lg">
                Enter your home&rsquo;s square footage to see a range.
              </p>
            )}
            {placeholder ? (
              <p className="mt-4 rounded-md border border-dashed border-sky px-3 py-2 text-sm text-white">
                Placeholder prices for testing. They are hidden on the live site
                until real prices are published.
              </p>
            ) : null}
            <p className="mt-4 text-sm text-steel-light">
              A range, not a quote. Steep roofs, heavy debris and hard access
              can change the final price.
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-2xl">Get your exact price</p>
            <p className="mt-3 text-steel-light">
              Every home is different, so we price each one individually. Send
              these answers with a quote request and we will reply with a price.
            </p>
          </>
        )}
        <button
          type="submit"
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-lg bg-sky px-5 font-semibold text-navy hover:bg-sky-deep md:mt-auto"
        >
          Get exact quote
        </button>
      </div>
    </form>
  );
}
