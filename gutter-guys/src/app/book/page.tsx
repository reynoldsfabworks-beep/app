import Link from "next/link";
import { business } from "@config/business";
import { homeZones, tripFees } from "@config/offers";
import { WaysToSave } from "@/components/content/WaysToSave";
import { PageIntro } from "@/components/layout/PageIntro";
import { JobBookingForm } from "@/components/tools/JobBookingForm";
import { QuoteForm } from "@/components/tools/QuoteForm";
import { CallButton, TextButton } from "@/components/ui/buttons";
import { CheckIcon, PhoneIcon } from "@/components/ui/icons";
import { pages } from "@/content/pages";
import { bookingMode } from "@/lib/bookingStatus";
import { promoDeals } from "@/lib/promoDiscount";
import { publicPromos } from "@/lib/publicPromos";
import { dollars } from "@/lib/jobPrice";
import { pageMetadata } from "@/lib/seo";
import { zoneMiles } from "@/lib/zipZones";

/** "live" or "demo": customers book jobs online. "off": the quote form. */
const mode = bookingMode();
const online = mode !== "off";
// Until online booking is set up, links to /book (listings, posts) get the
// photo quote form, with the quote page's words so nothing promises booking.
const copy = online ? pages.book : { ...pages.quote, path: pages.book.path };

export const metadata = pageMetadata(copy);

const windowHours = (business.booking?.arrivalWindowMinutes ?? 120) / 60;
const nearMiles = zoneMiles[Math.max(...homeZones) - 1];
const fees = ([2, 3, 4] as const)
  .filter((z) => tripFees[z] > 0)
  .map((z) => `${dollars(tripFees[z])} up to ${zoneMiles[z - 1]} miles`);

const points = [
  "Your price shows before you book, with every line spelled out",
  `Pick a day and a ${windowHours}-hour arrival window. Only open times are shown`,
  "Nothing is due when you book, and you can cancel with your link",
  "If the job is not what you entered, we tell you the new price before we start, and you can say no at no charge",
  ...(fees.length > 0
    ? [
        `No trip fee within ${nearMiles} miles of ${business.baseCity}. Farther out: ${fees.join(", ")}`,
      ]
    : []),
];

export default async function BookPage() {
  // Promotions with money off running today: the price box shows them.
  const deals = online ? promoDeals(await publicPromos()) : [];
  return (
    <>
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[
          { name: online ? "Book online" : "Get a price", path: copy.path },
        ]}
      >
        <CallButton location="book-intro" />
        <TextButton location="book-intro-text" tone="dark" />
      </PageIntro>
      <div className="bg-off-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.6fr_1fr]">
          {online ? (
            <JobBookingForm demo={mode === "demo"} deals={deals} />
          ) : (
            <QuoteForm />
          )}
          <aside
            aria-labelledby="book-how"
            className="grid content-start gap-6"
          >
            {online ? (
              <div className="rounded-card bg-white p-6 ring-1 ring-line">
                <h2 id="book-how" className="text-xl">
                  How booking works
                </h2>
                <ul className="mt-4 grid gap-3">
                  {points.map((t) => (
                    <li key={t} className="flex gap-3">
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sky">
                        <CheckIcon className="size-4" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-card bg-white p-6 ring-1 ring-line">
                <h2 id="book-how" className="text-xl">
                  Our prices
                </h2>
                <p className="mt-3">
                  Our prices are listed on our{" "}
                  <Link
                    href={pages.pricing.path}
                    className="font-semibold underline"
                  >
                    pricing page
                  </Link>
                  . Send your details and we reply with the price for your home.
                </p>
              </div>
            )}
            <div className="rounded-card bg-white p-6 ring-1 ring-line">
              <h2 className="text-xl">Ways to pay less</h2>
              <WaysToSave className="mt-4" sameVisit />
            </div>
            {online ? (
              <div className="surface-dark rounded-card bg-navy p-6 text-white">
                <p className="flex items-center gap-2 font-display text-xl">
                  <PhoneIcon className="size-5" /> Job not listed?
                </p>
                <p className="mt-2 text-steel-light">
                  <Link href="/quote" className="text-white underline">
                    Send photos for a price
                  </Link>
                  {business.phone.texts
                    ? `, or text them to ${business.phone.display}.`
                    : `, or call ${business.phone.display}.`}
                </p>
                <div className="mt-4">
                  <CallButton location="book-aside" />
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </>
  );
}
