import Link from "next/link";
import { business } from "@config/business";
import { CallLink } from "@/components/ui/CallLink";
import { formatMoney, pricesVisible, startingPrice } from "@/lib/format";

/** Shared, config-driven part of the "How much does it cost in X?" answer. */
export function LocalCost({ note, location }: { note: string; location: string }) {
  return (
    <>
      <p>{note}</p>
      {pricesVisible() ? (
        <p>
          Gutter cleaning with {business.name} starts at {formatMoney(startingPrice())}. Use the{" "}
          <Link href="/pricing#estimate">instant estimate</Link> for a range for your home, or{" "}
          <Link href="/quote?service=gutter-cleaning">request a quote</Link> for an exact price.
        </p>
      ) : (
        <p>
          For an exact price, call{" "}
          <CallLink location={location}>{business.phone.display}</CallLink> or{" "}
          <Link href="/quote?service=gutter-cleaning">request a quote</Link> with a few photos. See{" "}
          <Link href="/pricing">what affects the price</Link>.
        </p>
      )}
    </>
  );
}
