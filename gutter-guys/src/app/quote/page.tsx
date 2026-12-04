import { business } from "@config/business";
import { PageIntro } from "@/components/layout/PageIntro";
import { BookingForm } from "@/components/tools/BookingForm";
import { QuoteForm } from "@/components/tools/QuoteForm";
import { CallButton } from "@/components/ui/buttons";
import { CameraIcon, CheckIcon, PhoneIcon } from "@/components/ui/icons";
import { pages } from "@/content/pages";
import { bookingMode } from "@/lib/bookingStatus";
import { pageMetadata } from "@/lib/seo";

const copy = pages.quote;
/** "live" or "demo": customers book a quote visit on the calendar. "off": the request form. */
const mode = bookingMode();

export const metadata = pageMetadata(copy);

const windowHours = (business.booking?.arrivalWindowMinutes ?? 120) / 60;
const visitPoints = [
  `Pick a day and a ${windowHours}-hour arrival window`,
  "Only open times are shown, so the time you pick is held for you",
  `We look at the job and give you a price${business.freeQuotes ? ", free" : ""}`,
  "Nothing to pay when you book, and no obligation",
  ...(business.travelRadius
    ? [
        `We come to homes in the ${business.region} and cities within ${business.travelRadius}`,
      ]
    : []),
];

const tips = [
  "A city or ZIP code is enough for a price. We ask for the street address only when we book.",
  "Photos from the ground help: the gutters, any sagging, and trees over the roof.",
  "Tell us how many stories your home has and anything tricky about access.",
  "For handyman jobs, describe what needs fixing and add a photo if you can.",
];

export default function QuotePage() {
  const visits = mode !== "off";
  const points = visits ? visitPoints : tips;
  return (
    <>
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[
          {
            name: visits ? "Book a quote visit" : "Request a quote",
            path: copy.path,
          },
        ]}
      >
        <CallButton location="quote-intro" />
      </PageIntro>
      <div className="bg-off-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.6fr_1fr]">
          {visits ? <BookingForm demo={mode === "demo"} /> : <QuoteForm />}
          <aside
            aria-labelledby="quote-tips"
            className="grid content-start gap-6"
          >
            <div className="rounded-card bg-white p-6 ring-1 ring-line">
              <h2 id="quote-tips" className="text-xl">
                {visits
                  ? "How a quote visit works"
                  : "Tips for an accurate quote"}
              </h2>
              <ul className="mt-4 grid gap-3">
                {points.map((t, i) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sky">
                      {i === 1 && !visits ? (
                        <CameraIcon className="size-4" />
                      ) : (
                        <CheckIcon className="size-4" />
                      )}
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="surface-dark rounded-card bg-navy p-6 text-white">
              <p className="flex items-center gap-2 font-display text-xl">
                <PhoneIcon className="size-5" /> Rather talk?
              </p>
              <p className="mt-2 text-steel-light">
                {business.phone.texts ? "Call or text" : "Call"} {business.name}{" "}
                {visits
                  ? "and we can find a time that works on the phone."
                  : "and we can sort out a price on the phone."}
              </p>
              <div className="mt-4">
                <CallButton location="quote-aside" />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
