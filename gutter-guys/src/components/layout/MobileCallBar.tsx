import { Suspense } from "react";
import Link from "next/link";
import { business } from "@config/business";
import { enabledServices } from "@config/services";
import { CallLink } from "@/components/ui/CallLink";
import { TextLink } from "@/components/ui/TextLink";
import { MessageIcon, PhoneIcon } from "@/components/ui/icons";
import { MobileBookLink } from "@/components/layout/MobileBookLink";
import { guides } from "@/content/guides";
import { ctaFor, jobsOnline } from "@/lib/cta";

/** Booking links for pages about one job: service pages and guides. */
function bookingLinks(): Record<string, string> {
  const links: Record<string, string> = {};
  for (const s of enabledServices) {
    const href = ctaFor(s.slug).href;
    if (href.startsWith("/book")) links[`/services/${s.slug}`] = href;
  }
  for (const g of guides) {
    const href = g.priceOffers?.[0]
      ? `/book?offer=${g.priceOffers[0]}`
      : g.services[0]
        ? ctaFor(g.services[0]).href
        : "";
    if (href.startsWith("/book")) links[`/guides/${g.slug}`] = href;
  }
  return links;
}

/** Sticky call, text and book bar on small screens. Plain links, so it works without JavaScript. */
export function MobileCallBar() {
  // With online booking on, "See price" leads; otherwise calling does.
  const online = jobsOnline();
  const solid =
    "flex min-h-12 items-center justify-center gap-2 rounded-lg bg-sky px-2 font-semibold text-navy no-underline";
  const line =
    "flex min-h-12 items-center justify-center gap-2 rounded-lg border-2 border-white px-2 font-semibold text-white no-underline";
  return (
    <nav
      aria-label="Call, text or book"
      className="mobile-call-bar surface-dark fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-navy px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <div
        className={`grid gap-2 ${business.phone.texts ? "grid-cols-3" : "grid-cols-2"}`}
      >
        <CallLink location="mobile-bar" className={online ? line : solid}>
          <PhoneIcon className="size-5" />
          <span>Call</span>
        </CallLink>
        {business.phone.texts ? (
          <TextLink
            location="mobile-bar"
            body={`Hi ${business.name}, I would like a price. Here are photos of the job:`}
            className={line}
          >
            <MessageIcon className="size-5" />
            <span>Text</span>
          </TextLink>
        ) : null}
        {online ? (
          // The fallback is what shows before the page's path is known.
          <Suspense
            fallback={
              <Link
                href="/book"
                className={`${solid} text-center leading-tight`}
              >
                See price
              </Link>
            }
          >
            <MobileBookLink
              hrefs={bookingLinks()}
              className={`${solid} text-center leading-tight`}
            />
          </Suspense>
        ) : (
          <Link href="/quote" className={`${line} text-center leading-tight`}>
            Get a quote
          </Link>
        )}
      </div>
    </nav>
  );
}
