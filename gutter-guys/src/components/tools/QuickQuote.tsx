import { business } from "@config/business";
import { CallLink } from "@/components/ui/CallLink";
import { ArrowIcon } from "@/components/ui/icons";
import { quoteVisitsOnline } from "@/lib/bookingStatus";
import { isAlwaysOpen } from "@/lib/hours";

/**
 * A one-field start to the quote page. It is a plain GET form, so it works
 * without JavaScript: it opens /quote with the ZIP code (and service) filled in.
 * When quote visits are booked online, /quote is the booking calendar.
 */
export function QuickQuote({
  id,
  tone = "light",
  service,
  className = "",
}: {
  /** Unique per page, used for the input and hint ids. */
  id: string;
  /** "light" on white cards, "dark" on navy. */
  tone?: "light" | "dark";
  /** A service slug from config/services.ts to preselect on the quote form. */
  service?: string;
  className?: string;
}) {
  const inputId = `${id}-zip`;
  const hintId = `${id}-hint`;
  const book = quoteVisitsOnline();
  return (
    <form action="/quote" method="get" className={className}>
      <label
        htmlFor={inputId}
        className={`font-semibold ${tone === "dark" ? "text-white" : "text-navy"}`}
      >
        Your ZIP code
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id={inputId}
          name="location"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={10}
          aria-describedby={hintId}
          className="block min-h-12 w-full min-w-0 rounded-lg border-2 border-line bg-white px-3 py-2 text-base text-navy sm:flex-1"
        />
        {service ? (
          <input type="hidden" name="service" value={service} />
        ) : null}
        <button
          type="submit"
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-sky px-5 py-3 text-base font-semibold text-navy hover:bg-sky-deep"
        >
          {book ? "See open times" : "Get my price"}
          <ArrowIcon className="size-5" />
        </button>
      </div>
      <p
        id={hintId}
        className={`mt-2 text-sm ${tone === "dark" ? "text-steel-light" : "text-muted"}`}
      >
        {book
          ? `Next you pick a day and time for a ${business.freeQuotes ? "free " : ""}quote visit. It takes about a minute.`
          : "Next you add your name, phone and the job. It takes about a minute."}
      </p>
    </form>
  );
}

/** "Rather talk? Call or text … any time." built from config. */
export function RatherTalk({
  location,
  tone = "light",
  className = "",
}: {
  location: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const verb = business.phone.texts ? "Call or text" : "Call";
  const when = isAlwaysOpen(business.hours) ? ", day or night" : "";
  return (
    <p
      className={`${tone === "dark" ? "text-steel-light" : "text-muted"} ${className}`}
    >
      Rather talk? {verb}{" "}
      <CallLink
        location={location}
        className={`font-semibold underline ${tone === "dark" ? "text-white" : "text-navy"}`}
      >
        {business.phone.display}
      </CallLink>
      {when}.
    </p>
  );
}

/** A white card with a heading, the ZIP form and a call line. */
export function QuickQuoteCard({
  id,
  heading,
  intro,
  service,
  headingLevel = "h2",
  call = true,
  className = "",
}: {
  id: string;
  heading: string;
  intro?: string;
  service?: string;
  headingLevel?: "h2" | "h3" | "p";
  /** Show the "Rather talk?" line. Off where a call button sits next to the card. */
  call?: boolean;
  className?: string;
}) {
  const Heading = headingLevel;
  return (
    <div
      className={`surface-light rounded-card bg-white p-6 text-navy shadow-xl ring-1 ring-line sm:p-7 ${className}`}
    >
      <Heading className="font-display text-2xl leading-tight sm:text-3xl">
        {heading}
      </Heading>
      {intro ? <p className="mt-2 text-muted">{intro}</p> : null}
      <QuickQuote id={id} service={service} className="mt-5" />
      {call ? (
        <RatherTalk
          location={`${id}-call`}
          className="mt-5 border-t border-line pt-4"
        />
      ) : null}
    </div>
  );
}
