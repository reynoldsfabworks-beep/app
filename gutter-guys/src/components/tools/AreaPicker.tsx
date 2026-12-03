"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useSyncExternalStore } from "react";

export type PickerCounty = {
  slug: string;
  name: string;
  cities: { slug: string; name: string }[];
};

const subscribe = () => () => {};

/**
 * County -> city -> Go. Rendered only once JavaScript is running; the full
 * list of links below it (AreaLinks) is the no-JavaScript fallback and what
 * crawlers follow.
 */
export function AreaPicker({ counties }: { counties: PickerCounty[] }) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const router = useRouter();
  const id = useId();
  const [county, setCounty] = useState("");
  const [city, setCity] = useState("");

  if (!mounted) return null;

  const selected = counties.find((c) => c.slug === county);
  const href = selected
    ? `/service-areas/${selected.slug}${city ? `/${city}` : ""}`
    : "";

  return (
    <form
      className="grid gap-4 rounded-card bg-navy p-5 text-white sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-6 surface-dark"
      onSubmit={(e) => {
        e.preventDefault();
        if (href) router.push(href);
      }}
    >
      <div>
        <label htmlFor={`${id}-county`} className="font-semibold">
          County
        </label>
        <select
          id={`${id}-county`}
          value={county}
          onChange={(e) => {
            setCounty(e.target.value);
            setCity("");
          }}
          className="mt-2 block min-h-12 w-full rounded-lg border-2 border-white/30 bg-white px-3 text-base text-navy"
        >
          <option value="">Choose a county</option>
          {counties.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-city`} className="font-semibold">
          City <span className="font-normal text-steel-light">(optional)</span>
        </label>
        <select
          id={`${id}-city`}
          value={city}
          onChange={(e) => setCity(e.target.value)}
          disabled={!selected || selected.cities.length === 0}
          className="mt-2 block min-h-12 w-full rounded-lg border-2 border-white/30 bg-white px-3 text-base text-navy disabled:bg-off-white disabled:text-muted"
        >
          <option value="">
            {selected && selected.cities.length === 0
              ? "Whole county"
              : "All of the county"}
          </option>
          {selected?.cities.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        disabled={!href}
        className="min-h-12 rounded-lg bg-sky px-6 font-semibold text-navy hover:bg-sky-deep disabled:cursor-not-allowed disabled:opacity-60"
      >
        Show my area
      </button>
    </form>
  );
}
