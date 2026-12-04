import Link from "next/link";
import { business } from "@config/business";
import { CallLink } from "@/components/ui/CallLink";
import { ctaFor, jobsOnline } from "@/lib/cta";
import { formatMoney, pricesVisible, startingPrice } from "@/lib/format";

/** Shared, config-driven part of the "How much does it cost in X?" answer. */
export function LocalCost({ note, location }: { note: string; location: string }) {
  const online = jobsOnline();
  const href = ctaFor("gutter-cleaning").href;
  return (
    <>
      <p>{note}</p>
      {pricesVisible() ? (
        <p>
          Gutter cleaning with {business.name} starts at {formatMoney(startingPrice())}.{" "}
          {online ? (
            <>
              <Link href={href}>See your exact price</Link> and book online.
            </>
          ) : (
            <>
              <Link href={href}>Request a quote</Link> for an exact price.
            </>
          )}
        </p>
      ) : (
        <p>
          For an exact price, call{" "}
          <CallLink location={location}>{business.phone.display}</CallLink> or{" "}
          <Link href="/quote?service=gutter-cleaning">request a quote</Link> with a few
          photos. See <Link href="/pricing">what affects the price</Link>.
        </p>
      )}
    </>
  );
}
