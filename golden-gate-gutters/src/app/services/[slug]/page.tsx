import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { confirmedServices, getService } from "@/content/services";
import { faqsFor } from "@/content/faq";
import { publishedGuides } from "@/content/guides";
import { pageMetadata } from "@/lib/seo";
import { faqSchema, serviceSchema } from "@/lib/schema";
import { cityPageCities } from "@/lib/cities";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section, SectionHeading } from "@/components/layout/Section";
import { ServiceIncludes, ServiceSteps } from "@/components/service/ServiceSteps";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { GuideCards } from "@/components/guides/GuideCards";
import { CtaBand } from "@/components/layout/CtaBand";
import { QuoteButton, CallButton } from "@/components/ui/buttons";
import { ArrowIcon } from "@/components/ui/icons";

// The whole page depends on the URL slug, so a shared App Shell would be empty.
// Navigation waits for this page's prerendered HTML instead (still fully static).
export const instant = false;

export function generateStaticParams() {
  return confirmedServices.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return pageMetadata({ title: service.metaTitle, description: service.metaDescription, path: `/services/${service.slug}` });
}

const textLink = "inline-flex items-center gap-2 text-lg text-navy underline decoration-orange decoration-2 underline-offset-4";

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const faqs = faqsFor("service");
  const guides = publishedGuides();
  const cities = cityPageCities();

  return (
    <>
      <JsonLd data={[serviceSchema(service), ...(faqs.length > 0 ? [faqSchema(faqs)] : [])]} />
      <PageIntro
        heading={service.heading}
        answer={service.answer}
        trail={[{ name: service.name, path: `/services/${service.slug}` }]}
        eyebrow="Residential gutter cleaning"
      >
        <QuoteButton />
        <CallButton location="service-intro" />
      </PageIntro>

      {service.includes.length > 0 ? (
        <Section labelledBy="includes" tone="white">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <SectionHeading id="includes">What does gutter cleaning include?</SectionHeading>
            <ServiceIncludes service={service} />
          </div>
        </Section>
      ) : null}

      <Section labelledBy="how-it-works" tone="deep">
        <SectionHeading id="how-it-works">How do I get my gutters cleaned?</SectionHeading>
        <div className="mt-10">
          <ServiceSteps service={service} />
        </div>
      </Section>

      {faqs.length > 0 ? (
        <Section labelledBy="service-faq" tone="cream">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <SectionHeading id="service-faq">Questions about gutter cleaning</SectionHeading>
              <p className="mt-6">
                <Link href="/faq" className={textLink}>
                  More gutter cleaning questions <ArrowIcon className="size-5 text-orange" />
                </Link>
              </p>
            </div>
            <FaqAccordion items={faqs} defaultOpen />
          </div>
        </Section>
      ) : null}

      <Section labelledBy="where" tone="white">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <SectionHeading id="where">Where do we offer gutter cleaning?</SectionHeading>
          <div>
            <p className="text-lg">
              We clean gutters for homes around the San Francisco Bay Area. Check your ZIP code on our service area page, or send your details with a quote request and we will let you know.
            </p>
            <ul className="mt-6 grid gap-3">
              <li>
                <Link href="/service-area" className={textLink}>
                  Check our service area <ArrowIcon className="size-5 text-orange" />
                </Link>
              </li>
              {cities.map((c) => (
                <li key={c.slug}>
                  <Link href={`/service-area/${c.slug}`} className={textLink}>
                    Gutter cleaning in {c.name} <ArrowIcon className="size-5 text-orange" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {guides.length > 0 ? (
        <Section labelledBy="service-guides" tone="deep">
          <SectionHeading id="service-guides">Gutter care guides</SectionHeading>
          <div className="mt-10">
            <GuideCards guides={guides} />
          </div>
        </Section>
      ) : null}

      <CtaBand location="service-cta" />
    </>
  );
}
