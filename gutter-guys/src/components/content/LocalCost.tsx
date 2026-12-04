import Link from "next/link";
import { business } from "@config/business";
import { CallLink } from "@/components/ui/CallLink";
import { quoteVisitsOnline } from "@/lib/bookingStatus";
import { formatMoney, pricesVisible, startingPrice } from "@/lib/format";

/** Shared, config-driven part of the "How much does it cost in X?" answer. */
export function LocalCost({ note, location }: { note: string; location: string }) {
  const quoteAction = quoteVisitsOnline()
    ? `Book a ${business.freeQuotes ? "free " : ""}quote visit`
    : "Request a quote";
  return (
    <>
      <p>{note}</p>
      {pricesVisible() ? (
        <p>
          Gutter cleaning with {business.name} starts at {formatMoney(startingPrice())}.{" "}
          <Link href="/quote?service=gutter-cleaning">{quoteAction}</Link> for an exact price.
        </p>
      ) : (
        <p>
          For an exact price, call{" "}
          <CallLink location={location}>{business.phone.display}</CallLink> or{" "}
          <Link href="/quote?service=gutter-cleaning">{quoteAction.toLowerCase()}</Link>
          {quoteVisitsOnline() ? "" : " with a few photos"}. See{" "}
          <Link href="/pricing">what affects the price</Link>.
        </p>
      )}
    </>
  );
}
