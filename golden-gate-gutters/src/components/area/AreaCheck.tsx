"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { checkServiceArea, type AreaCheckResult } from "@/lib/cities";
import { quoteCopy } from "@/content/quote";
import { siteConfig } from "@/content/site";
import { buttonStyles } from "@/components/ui/buttons";

/** "Do we serve your area?" ZIP / address check. Never says no. */
export function AreaCheck({ tone = "light" }: { tone?: "light" | "dark" }) {
  const id = useId();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<AreaCheckResult | null>(null);
  const dark = tone === "dark";

  return (
    <div>
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          setResult(checkServiceArea(value));
        }}
      >
        <div className="flex-1">
          <label htmlFor={id} className={`block ${dark ? "text-cream" : "text-navy"}`}>
            ZIP code or street address
          </label>
          <input
            id={id}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="postal-code"
            className="mt-2 block min-h-12 w-full rounded-md border-2 border-navy/70 bg-white px-3 text-lg text-navy"
          />
        </div>
        <button type="submit" className={dark ? buttonStyles.solidDark : buttonStyles.outlineLight}>
          Check my area
        </button>
      </form>
      <div role="status" aria-live="polite" className="mt-4 min-h-7">
        {result?.status === "served" ? (
          <p className={dark ? "text-cream" : "text-navy"}>{quoteCopy.location.served(result.city.name)}</p>
        ) : null}
        {result?.status === "unknown" ? (
          <p className={dark ? "text-cream" : "text-navy"}>{quoteCopy.location.unknown}</p>
        ) : null}
        {result?.status === "invalid" ? (
          <p className={dark ? "text-cream" : "text-navy"}>Enter a ZIP code or street address.</p>
        ) : null}
      </div>
      {result && result.status !== "invalid" ? (
        <Link href="/quote" className={`mt-2 ${buttonStyles.primary}`}>
          {siteConfig.cta.quote}
        </Link>
      ) : null}
    </div>
  );
}
