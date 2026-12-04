import Link from "next/link";
import { business } from "@config/business";
import { homeZones } from "@config/offers";
import { PageIntro } from "@/components/layout/PageIntro";
import { BookingForm } from "@/components/tools/BookingForm";
import { QuoteForm } from "@/components/tools/QuoteForm";
import { CallButton } from "@/components/ui/buttons";
import { CheckIcon, PhoneIcon } from "@/components/ui/icons";
import { pages } from "@/content/pages";
import { bookingMode } from "@/lib/bookingStatus";
import { pageMetadata } from "@/lib/seo";
import { zoneMiles } from "@/lib/zipZones";

const copy = pages.quoteVisit;
/** "live" or "demo": customers book a quote visit on the calendar. "off": the request form. */
const mode = bookingMode();

export const metadata = pageMetadata(copy);

const windowHours = (business.booking?.arrivalWindowMinutes ?? 120) / 60;
const nearMiles = zoneMiles[Math.max(...homeZones) - 1];
const visitPoints = [
  `Pick a day and a ${windowHours}-hour arrival window`,
  "Only open times are shown, so the time you pick is held for you",
  `We look at the job and give you a price${business.freeQuotes ? ", free" : ""}`,
  "If you say yes and there is time, we do the work on the same visit",
  "Nothing to pay when you book, and no obligation",
  `For homes within about ${nearMiles} miles of ${business.baseCity}`,
];

export default function QuoteVisitPage() {
  const visits = mode !== "off";
  return (
    <>
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[
          { name: "Send photos for a price", path: pages.quote.path },
          { name: "Quote visit", path: copy.path },
        ]}
      >
        <CallButton location="visit-intro" />
      </PageIntro>
      <div className="bg-off-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.6fr_1fr]">
          {visits ? <BookingForm demo={mode === "demo"} /> : <QuoteForm />}
          <aside
            aria-labelledby="visit-how"
            className="grid content-start gap-6"
          >
            <div className="rounded-card bg-white p-6 ring-1 ring-line">
              <h2 id="visit-how" className="text-xl">
                How a quote visit works
              </h2>
              <ul className="mt-4 grid gap-3">
                {visitPoints.map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sky">
                      <CheckIcon className="size-4" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              {visits ? (
                <p className="mt-4">
                  Most jobs do not need a visit.{" "}
                  <Link href="/book" className="font-semibold underline">
                    See your price online
                  </Link>{" "}
                  or{" "}
                  <Link href="/quote" className="font-semibold underline">
                    send photos
                  </Link>
                  .
                </p>
              ) : null}
            </div>
            <div className="surface-dark rounded-card bg-navy p-6 text-white">
              <p className="flex items-center gap-2 font-display text-xl">
                <PhoneIcon className="size-5" /> Rather talk?
              </p>
              <p className="mt-2 text-steel-light">
                {business.phone.texts ? "Call or text" : "Call"} {business.name}{" "}
                and we can find a time that works on the phone.
              </p>
              <div className="mt-4">
                <CallButton location="visit-aside" />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
