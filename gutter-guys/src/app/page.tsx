import Link from "next/link";
import { business } from "@config/business";
import { FaqList } from "@/components/content/FaqList";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { TrustStrip } from "@/components/home/TrustStrip";
import { CtaBand } from "@/components/layout/CtaBand";
import { Section } from "@/components/layout/Section";
import { JsonLd } from "@/components/seo/JsonLd";
import { WhereWeWork } from "@/components/tools/AreaLinks";
import { EstimatorTool } from "@/components/tools/EstimatorSection";
import { QuickQuoteCard } from "@/components/tools/QuickQuote";
import { CallButton } from "@/components/ui/buttons";
import { CheckIcon } from "@/components/ui/icons";
import { getFaqsById } from "@/content/faq";
import {
  gutterSigns,
  homeCopy,
  howItWorks,
  pages,
  whyChooseUs,
} from "@/content/pages";
import { pricesVisible } from "@/lib/format";
import { canBookOnline } from "@/lib/bookingStatus";
import { faqSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const copy = pages.home;

export const metadata = pageMetadata(copy);

export default function HomePage() {
  const why = whyChooseUs();
  const faqs = getFaqsById([
    "cost",
    "how-often",
    "best-time",
    "areas",
    "photos",
    "if-not-cleaned",
  ]);

  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      <section
        aria-labelledby="hero-heading"
        className="surface-dark relative overflow-hidden bg-navy text-white"
      >
        {/* On phones the quote card sits right under the headline; on wide
            screens it moves to the right of both text blocks. */}
        <div className="mx-auto grid max-w-6xl gap-8 px-4 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-20 lg:grid-cols-[1.35fr_1fr] lg:gap-x-10 lg:gap-y-0">
          <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
            <p className="text-sm font-semibold tracking-[0.14em] text-steel-light uppercase">
              {business.tagline} · {business.region}
            </p>
            <h1
              id="hero-heading"
              className="mt-4 text-[2.6rem] leading-[1.02] sm:text-6xl"
            >
              <span className="text-sky">{business.name},</span>{" "}
              {business.baseCity} gutter cleaning
            </h1>
            <p className="mt-5 max-w-xl font-display text-xl text-white sm:text-2xl">
              {homeCopy.valueProp}
            </p>
          </div>
          <QuickQuoteCard
            id="hero-quote"
            heading="Get a gutter cleaning price"
            intro={
              canBookOnline("gutter-cleaning")
                ? "Start with your ZIP code, then see your price and book a time online."
                : "Start with your ZIP code. You get a price before any work starts."
            }
            service="gutter-cleaning"
            className="mx-auto w-full max-w-md lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center"
          />
          <div className="lg:col-start-1 lg:row-start-2">
            <p
              className="max-w-xl text-lg text-steel-light lg:mt-4"
              data-answer
            >
              {copy.answer}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <CallButton location="hero" className="text-lg" />
            </div>
          </div>
        </div>
      </section>

      <TrustStrip />

      {why.length > 0 ? (
        <Section id="why" heading={homeCopy.whyHeading}>
          <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            {why.map((item) => (
              <li key={item.title} className="flex gap-4">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-sky text-navy">
                  <CheckIcon className="size-5" />
                </span>
                <span>
                  <span className="block font-display text-xl text-navy">
                    {item.title}
                  </span>
                  <span className="mt-1 block text-muted">{item.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section
        id="services"
        heading={homeCopy.servicesHeading}
        intro="Everything your gutters need to carry winter rain off the roof and away from the house."
        tone="off-white"
      >
        <ServicesGrid withHandyman />
      </Section>

      <Section
        id="signs"
        heading={gutterSigns.heading}
        intro={gutterSigns.intro}
      >
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <div>
            <ol className="grid gap-3 sm:grid-cols-2">
              {gutterSigns.items.map((sign, i) => (
                <li
                  key={sign}
                  className="flex gap-3 rounded-card border border-line bg-white p-4"
                >
                  <span
                    aria-hidden="true"
                    className="font-display text-2xl leading-none text-navy"
                  >
                    {i + 1}
                  </span>
                  <span>{sign}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5">
              <Link
                href={`/guides/${gutterSigns.guideSlug}`}
                className="font-semibold text-navy underline"
              >
                More signs, and how to check safely from the ground
              </Link>
            </p>
          </div>
          <QuickQuoteCard
            id="signs-quote"
            heading="Seeing any of these?"
            headingLevel="h3"
            intro="Get your gutters cleaned before the next storm. Enter your ZIP code to start."
            service="gutter-cleaning"
          />
        </div>
      </Section>

      <Section
        id="how"
        heading={homeCopy.howHeading}
        intro="Three steps, no runaround."
        tone="off-white"
      >
        <HowItWorks steps={howItWorks} />
      </Section>

      <Section
        id="estimate"
        heading={homeCopy.estimatorHeading}
        intro={
          pricesVisible()
            ? "Answer three quick questions for a price range. For an exact price, send a quote request."
            : "Answer three quick questions and send them with a quote request. We will reply with a price for your home."
        }
      >
        <EstimatorTool />
        <p className="mt-4 text-muted">
          Want the details? See{" "}
          <Link href="/pricing" className="font-semibold text-navy underline">
            what affects the price
          </Link>
          .
        </p>
      </Section>

      <Section
        id="areas"
        heading={homeCopy.areasHeading}
        intro={pages.serviceAreas.answer}
        tone="off-white"
      >
        <WhereWeWork />
      </Section>

      <Section id="faq" heading={homeCopy.faqHeading}>
        <FaqList items={faqs} />
        <p className="mt-6">
          <Link href="/faq" className="font-semibold underline">
            See all questions
          </Link>
        </p>
      </Section>

      <CtaBand location="home-cta" />
    </>
  );
}
