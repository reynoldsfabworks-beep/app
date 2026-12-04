import { business } from "@config/business";
import { offers } from "@config/offers";
import { bookingMode } from "./bookingStatus";
import { quoteLabel } from "./format";

/**
 * Where "book" buttons go. Server only (reads the booking settings).
 *
 * With online booking on, jobs with a set price go to /book and everything
 * else to the photo quote form. With it off, everything goes to the form.
 */

export const bookLabel = "See prices and book";
export const photoLabel = "Send photos for a price";

/** True when customers can book jobs online (or try it in a preview). */
export const jobsOnline = () => bookingMode() !== "off";

/** The main button for a page, optionally for one service (a service or handyman slug). */
export function ctaFor(service?: string): { href: string; label: string } {
  const q = (s: string) => `/quote?service=${encodeURIComponent(s)}`;
  if (!jobsOnline())
    return { href: service ? q(service) : "/quote", label: quoteLabel };
  if (!service) return { href: "/book", label: bookLabel };
  // Add-ons such as downspout flushing are booked with a gutter cleaning.
  const slug = business.pricing.addOns[service] ? "gutter-cleaning" : service;
  const offer = offers.find((o) => o.service === slug);
  return offer
    ? { href: `/book?offer=${offer.id}`, label: "See your price and book" }
    : { href: q(service), label: photoLabel };
}
