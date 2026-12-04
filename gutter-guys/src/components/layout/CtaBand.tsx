import { QuickQuoteCard } from "@/components/tools/QuickQuote";
import { CallButton } from "@/components/ui/buttons";
import { homeCopy } from "@/content/pages";
import { quoteVisitsOnline } from "@/lib/bookingStatus";

/** Closing call to action on every page: call, or start a quote with a ZIP code. */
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
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 id={id} className="text-4xl sm:text-5xl">
            {heading.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="text-sky">{heading.split(" ").at(-1)}</span>
          </h2>
          <p className="mt-4 max-w-xl text-lg text-steel-light">{body}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <CallButton location={location} />
          </div>
        </div>
        <QuickQuoteCard
          id={`${id}-quote`}
          heading={
            quoteVisitsOnline() ? "Or book a quote visit" : "Or start a quote"
          }
          headingLevel="p"
          service={service}
          call={false}
          className="w-full max-w-md lg:justify-self-end"
        />
      </div>
    </section>
  );
}
