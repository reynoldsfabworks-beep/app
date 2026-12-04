import Link from "next/link";
import { business } from "@config/business";
import { PageIntro } from "@/components/layout/PageIntro";
import { QuoteForm } from "@/components/tools/QuoteForm";
import { CallButton, TextButton } from "@/components/ui/buttons";
import { CameraIcon, CheckIcon, PhoneIcon } from "@/components/ui/icons";
import { pages } from "@/content/pages";
import { jobsOnline } from "@/lib/cta";
import { pageMetadata } from "@/lib/seo";

const copy = pages.quote;

export const metadata = pageMetadata(copy);

const tips = [
  "A city or ZIP code is enough for a price. We ask for the street address only when we book.",
  "Photos from the ground help: the gutters, any sagging, and trees over the roof.",
  "Tell us how many stories your home has and anything tricky about access.",
  "For handyman jobs, describe what needs fixing and add a photo if you can.",
];

/** The photo quote form. Jobs with a set price are booked on /book. */
export default function QuotePage() {
  const online = jobsOnline();
  return (
    <>
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[{ name: "Send photos for a price", path: copy.path }]}
      >
        <TextButton location="quote-intro-text" tone="dark" />
        <CallButton location="quote-intro" />
      </PageIntro>
      <div className="bg-off-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.6fr_1fr]">
          <QuoteForm />
          <aside
            aria-labelledby="quote-tips"
            className="grid content-start gap-6"
          >
            {online ? (
              <div className="rounded-card bg-white p-6 ring-1 ring-line">
                <h2 className="text-xl">Want a price right now?</h2>
                <p className="mt-3">
                  Gutter cleaning, windows, dryer vents, soft washing, solar
                  panels, driveways, yard care, trash cans and dog waste have
                  set prices.{" "}
                  <Link href="/book" className="font-semibold underline">
                    See your price and book
                  </Link>
                  .
                </p>
                <p className="mt-3">
                  Need someone to look first?{" "}
                  <Link href="/quote/visit" className="font-semibold underline">
                    Book a {business.freeQuotes ? "free " : ""}quote visit
                  </Link>{" "}
                  (homes near {business.baseCity}).
                </p>
              </div>
            ) : null}
            <div className="rounded-card bg-white p-6 ring-1 ring-line">
              <h2 id="quote-tips" className="text-xl">
                Tips for an accurate quote
              </h2>
              <ul className="mt-4 grid gap-3">
                {tips.map((t, i) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sky">
                      {i === 1 ? (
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
                and we can sort out a price on the phone.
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
