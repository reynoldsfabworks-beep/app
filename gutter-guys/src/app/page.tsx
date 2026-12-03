import Link from "next/link";
import { business } from "@config/business";
import { BrandSign } from "@/components/brand/Logo";
import { FaqList } from "@/components/content/FaqList";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { TrustStrip } from "@/components/home/TrustStrip";
import { CtaBand } from "@/components/layout/CtaBand";
import { Section } from "@/components/layout/Section";
import { JsonLd } from "@/components/seo/JsonLd";
import { WhereWeWork } from "@/components/tools/AreaLinks";
import { EstimatorTool } from "@/components/tools/EstimatorSection";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { getFaqsById } from "@/content/faq";
import { homeCopy, howItWorks, pages } from "@/content/pages";
import { pricesVisible } from "@/lib/format";
import { faqSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const copy = pages.home;

export const metadata = pageMetadata(copy);

export default function HomePage() {
  const faqs = getFaqsById(["how-often", "cost", "best-time", "areas", "photos", "if-not-cleaned"]);

  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      <section aria-labelledby="hero-heading" className="surface-dark relative overflow-hidden bg-navy text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-20 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <p className="text-sm font-semibold tracking-[0.14em] text-steel-light uppercase">
              {business.tagline} · {business.region}
            </p>
            <h1 id="hero-heading" className="mt-4 text-[2.6rem] leading-[1.02] sm:text-6xl">
              <span className="text-sky">{business.name},</span> {business.baseCity} gutter cleaning
            </h1>
            <p className="mt-5 max-w-xl font-display text-xl text-white sm:text-2xl">{homeCopy.valueProp}</p>
            <p className="mt-4 max-w-xl text-lg text-steel-light" data-answer>
              {copy.answer}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <CallButton location="hero" className="text-lg" />
              <QuoteButton tone="dark" />
            </div>
          </div>
          <BrandSign location="hero-sign" className="mx-auto w-full max-w-md" />
        </div>
      </section>

      <TrustStrip />

      <Section
        id="services"
        heading={homeCopy.servicesHeading}
        intro="Everything your gutters need to carry winter rain off the roof and away from the house."
        tone="off-white"
      >
        <ServicesGrid withHandyman />
      </Section>

      <Section id="how" heading={homeCopy.howHeading} intro="Three steps, no runaround.">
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
        tone="off-white"
      >
        <EstimatorTool />
        <p className="mt-4 text-muted">
          Want the details? See <Link href="/pricing" className="font-semibold text-navy underline">what affects the price</Link>.
        </p>
      </Section>

      <Section id="areas" heading={homeCopy.areasHeading} intro={pages.serviceAreas.answer}>
        <WhereWeWork />
      </Section>

      <Section id="faq" heading={homeCopy.faqHeading} tone="off-white">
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
