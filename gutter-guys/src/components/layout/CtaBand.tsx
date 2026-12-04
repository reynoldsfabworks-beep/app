import { business } from "@config/business";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { homeCopy } from "@/content/pages";
import { quoteVisitsOnline } from "@/lib/bookingStatus";

/** Closing call to action on every page: call, or book a quote visit. */
export function CtaBand({
  location,
  heading = homeCopy.ctaHeading,
  body = homeCopy.ctaBody,
  service = "gutter-cleaning",
}: {
  location: string;
  heading?: string;
  body?: string;
  /** Service slug to preselect on the quote form. */
  service?: string;
}) {
  const id = `cta-${location}`;
  return (
    <section aria-labelledby={id} className="surface-dark bg-navy text-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 id={id} className="text-4xl sm:text-5xl">
          {heading.split(" ").slice(0, -1).join(" ")}{" "}
          <span className="text-sky">{heading.split(" ").at(-1)}</span>
        </h2>
        <p className="mt-4 max-w-xl text-lg text-steel-light">{body}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <CallButton location={location} />
          <QuoteButton
            tone="dark"
            href={`/quote?service=${encodeURIComponent(service)}`}
          >
            {quoteVisitsOnline()
              ? `Book a ${business.freeQuotes ? "free " : ""}quote visit`
              : "Get a quote"}
          </QuoteButton>
        </div>
      </div>
    </section>
  );
}
