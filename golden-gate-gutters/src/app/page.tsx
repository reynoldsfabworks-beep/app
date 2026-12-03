import type { Metadata } from "next";
import Link from "next/link";
import { pages } from "@/content/pages";
import { siteConfig } from "@/content/site";
import { getService } from "@/content/services";
import { faqsFor } from "@/content/faq";
import { publishedGuides } from "@/content/guides";
import { healthCheck } from "@/content/healthCheck";
import { pageMetadata } from "@/lib/seo";
import { localBusinessSchema, websiteSchema } from "@/lib/schema";
import { confirmedCities } from "@/lib/cities";
import { JsonLd } from "@/components/seo/JsonLd";
import { Hero } from "@/components/home/Hero";
import { Section, SectionHeading } from "@/components/layout/Section";
import { ServiceIncludes, ServiceSteps } from "@/components/service/ServiceSteps";
import { HealthCheck } from "@/components/health/HealthCheck";
import { QuoteWizard } from "@/components/quote/QuoteWizard";
import { BeforeAfterSlider } from "@/components/home/BeforeAfterSlider";
import { AreaCheck } from "@/components/area/AreaCheck";
import { CityList } from "@/components/area/CityList";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { GuideCards } from "@/components/guides/GuideCards";
import { CtaBand } from "@/components/layout/CtaBand";
import { ArrowIcon } from "@/components/ui/icons";

export const metadata: Metadata = pageMetadata(pages.home);

const textLink = "inline-flex items-center gap-2 text-lg text-navy underline decoration-orange decoration-2 underline-offset-4";

export default function HomePage() {
  const service = getService("gutter-cleaning");
  const faqs = faqsFor("home");
  const guides = publishedGuides();
  const cities = confirmedCities();
  const beforeAfter = siteConfig.features.beforeAfter;
  const showBeforeAfter = beforeAfter.enabled && beforeAfter.pairs.length > 0;

  return (
    <>
      <JsonLd data={[localBusinessSchema(), websiteSchema()]} />

      <Hero />

      {/* Direct answer, right under the hero. */}
      <Section labelledBy="what-we-do" tone="cream">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <SectionHeading id="what-we-do" eyebrow="What we do">
            What does Golden Gate Gutters do?
          </SectionHeading>
          <p className="text-xl leading-relaxed text-navy sm:text-2xl sm:leading-relaxed">{pages.home.answer}</p>
        </div>
      </Section>

      {service ? (
        <Section labelledBy="how-it-works" tone="deep">
          <SectionHeading id="how-it-works" eyebrow="Residential gutter cleaning">
            How does gutter cleaning work?
          </SectionHeading>
          <div className="mt-8 max-w-3xl">
            <ServiceIncludes service={service} />
          </div>
          <div className="mt-10">
            <ServiceSteps service={service} />
          </div>
          <p className="mt-10">
            <Link href={`/services/${service.slug}`} className={textLink}>
              More about our gutter cleaning service <ArrowIcon className="size-5 text-orange" />
            </Link>
          </p>
        </Section>
      ) : null}

      <Section id="health-check" labelledBy="health-check-heading" tone="cream">
        <SectionHeading id="health-check-heading" eyebrow={healthCheck.heading}>
          Are your gutters due for a cleaning?
        </SectionHeading>
        <p className="mt-4 max-w-2xl text-lg text-muted">{healthCheck.intro}</p>
        <div className="mt-10">
          <HealthCheck headingId="health-check-heading" />
        </div>
      </Section>

      <Section id="quote" labelledBy="quote-heading" tone="navy">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div>
            <SectionHeading id="quote-heading" eyebrow="Quote request" tone="dark">
              Request a gutter cleaning quote
            </SectionHeading>
            <p className="mt-4 text-lg text-cream/90">
              Three short steps. Tell us where your home is, what it is like and how to reach you, and we will follow up with a quote.
            </p>
          </div>
          <QuoteWizard source="home" />
        </div>
      </Section>

      {showBeforeAfter ? (
        <Section labelledBy="before-after" tone="cream">
          <SectionHeading id="before-after" eyebrow="Our work">
            Before and after
          </SectionHeading>
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            {beforeAfter.pairs.map((pair) => (
              <BeforeAfterSlider key={pair.before} pair={pair} />
            ))}
          </div>
        </Section>
      ) : null}

      <Section labelledBy="service-area-heading" tone="deep">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading id="service-area-heading" eyebrow="Service area">
              Where do we clean gutters?
            </SectionHeading>
            <p className="mt-4 text-lg text-navy">
              Golden Gate Gutters cleans gutters for homes around the San Francisco Bay Area. Check your ZIP code, or send your details and we will let you know.
            </p>
            <p className="mt-6">
              <Link href="/service-area" className={textLink}>
                See our service area <ArrowIcon className="size-5 text-orange" />
              </Link>
            </p>
          </div>
          <div className="rounded-card border border-line bg-white p-6 sm:p-8">
            <AreaCheck />
          </div>
        </div>
        {cities.length > 0 ? (
          <div className="mt-12">
            <CityList cities={cities} />
          </div>
        ) : null}
      </Section>

      {faqs.length > 0 ? (
        <Section labelledBy="faq-heading" tone="cream">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <SectionHeading id="faq-heading" eyebrow="FAQ">
                Common gutter cleaning questions
              </SectionHeading>
              <p className="mt-6">
                <Link href="/faq" className={textLink}>
                  All questions <ArrowIcon className="size-5 text-orange" />
                </Link>
              </p>
            </div>
            <FaqAccordion items={faqs} />
          </div>
        </Section>
      ) : null}

      {guides.length > 0 ? (
        <Section labelledBy="guides-heading" tone="deep">
          <SectionHeading id="guides-heading" eyebrow="Guides">
            Gutter care guides
          </SectionHeading>
          <div className="mt-10">
            <GuideCards guides={guides} />
          </div>
        </Section>
      ) : null}

      <CtaBand location="home-cta" />
    </>
  );
}
