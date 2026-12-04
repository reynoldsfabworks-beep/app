import { notFound } from "next/navigation";
import { business } from "@config/business";
import { PageIntro } from "@/components/layout/PageIntro";
import { BookingForm } from "@/components/tools/BookingForm";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { CheckIcon } from "@/components/ui/icons";
import { pages } from "@/content/pages";
import { bookingMode } from "@/lib/bookingStatus";
import { pageMetadata } from "@/lib/seo";

const copy = pages.book;
const mode = bookingMode();

// Indexed only once booking is live.
export const metadata = pageMetadata({ ...copy, noindex: mode !== "live" });

const points = [
  "A fixed price from your home's size, before you book",
  "Pick a day and a two-hour arrival window",
  "Nothing to pay when you book",
  "Cancel online with the link in your confirmation",
];

export default function BookPage() {
  if (mode === "off") notFound();
  return (
    <>
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[{ name: "Book online", path: copy.path }]}
      >
        <CallButton location="book-intro" />
      </PageIntro>
      <div className="bg-off-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.6fr_1fr]">
          <BookingForm demo={mode === "demo"} />
          <aside
            aria-labelledby="book-points"
            className="grid content-start gap-6"
          >
            <div className="rounded-card bg-white p-6 ring-1 ring-line">
              <h2 id="book-points" className="text-xl">
                How online booking works
              </h2>
              <ul className="mt-4 grid gap-3">
                {points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sky">
                      <CheckIcon className="size-4" />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="surface-dark rounded-card bg-navy p-6 text-white">
              <h2 className="text-xl">Need something else?</h2>
              <p className="mt-2 text-steel-light">
                Online booking is for gutter cleaning. For repairs, gutter
                guards or handyman work, get a{" "}
                {business.freeQuotes ? "free " : ""}quote and we will price it
                for you.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <QuoteButton tone="dark" />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
