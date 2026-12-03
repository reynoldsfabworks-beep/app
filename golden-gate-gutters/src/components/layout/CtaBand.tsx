import { QuoteButton, CallButton } from "@/components/ui/buttons";

/** Closing call to action used at the bottom of most pages. */
export function CtaBand({
  heading = "Ready for clear gutters?",
  body = "Send a few details about your home and we will follow up with a quote.",
  location,
}: {
  heading?: string;
  body?: string;
  location: string;
}) {
  const id = `cta-${location}`;
  return (
    <section aria-labelledby={id} className="surface-dark bg-navy text-cream">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 id={id} className="text-4xl text-cream sm:text-5xl">
            {heading}
          </h2>
          <p className="mt-4 text-lg text-cream/90">{body}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <QuoteButton />
          <CallButton location={location} variant="outlineDark" />
        </div>
      </div>
    </section>
  );
}
