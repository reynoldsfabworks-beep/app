import { BrandMark } from "@/components/brand/BrandMark";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { homeCopy } from "@/content/pages";

/** Closing call to action on every page. */
export function CtaBand({ location, heading = homeCopy.ctaHeading, body = homeCopy.ctaBody }: { location: string; heading?: string; body?: string }) {
  const id = `cta-${location}`;
  return (
    <section aria-labelledby={id} className="surface-dark bg-navy text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 sm:px-6 md:grid-cols-[1fr_auto]">
        <div>
          <h2 id={id} className="text-4xl sm:text-5xl">
            {heading.split(" ").slice(0, -1).join(" ")} <span className="text-sky">{heading.split(" ").at(-1)}</span>
          </h2>
          <p className="mt-4 max-w-xl text-lg text-steel-light">{body}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <CallButton location={location} />
            <QuoteButton tone="dark" />
          </div>
        </div>
        <BrandMark className="hidden h-36 w-36 md:block" />
      </div>
    </section>
  );
}
