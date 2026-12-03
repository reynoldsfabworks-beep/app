import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cityPageCopy } from "@/content/pages";
import { getService } from "@/content/services";
import { faqsFor } from "@/content/faq";
import { publishedGuides } from "@/content/guides";
import { pageMetadata } from "@/lib/seo";
import { localBusinessSchema, serviceSchema, faqSchema } from "@/lib/schema";
import { cityPageCities, getCityPage } from "@/lib/cities";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section, SectionHeading } from "@/components/layout/Section";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { CtaBand } from "@/components/layout/CtaBand";
import { QuoteButton, CallButton } from "@/components/ui/buttons";
import { CheckIcon } from "@/components/ui/icons";

/**
 * One page per confirmed city that has enough owner-supplied local notes.
 * Until then, a placeholder param keeps the static build valid and 404s.
 */
const PLACEHOLDER = "__no-city-pages__";

// The whole page depends on the URL slug, so a shared App Shell would be empty.
// Navigation waits for this page's prerendered HTML instead (still fully static).
export const instant = false;

export function generateStaticParams() {
  const cities = cityPageCities();
  return cities.length > 0 ? cities.map((c) => ({ city: c.slug })) : [{ city: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/service-area/[city]">): Promise<Metadata> {
  const { city: slug } = await params;
  const city = getCityPage(slug);
  if (!city) return {};
  return pageMetadata(cityPageCopy(city));
}

const textLink = "text-navy underline decoration-orange decoration-2 underline-offset-4";

export default async function CityPage({ params }: PageProps<"/service-area/[city]">) {
  const { city: slug } = await params;
  const city = getCityPage(slug);
  if (!city) notFound();

  const copy = cityPageCopy(city);
  const service = getService("gutter-cleaning");
  const faqs = faqsFor("city");
  const guides = publishedGuides();
  const nearby = cityPageCities().filter((c) => c.slug !== city.slug && c.region === city.region);

  return (
    <>
      <JsonLd
        data={[
          localBusinessSchema(),
          ...(service ? [serviceSchema(service, { city })] : []),
          ...(faqs.length > 0 ? [faqSchema(faqs)] : []),
        ]}
      />
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[
          { name: "Service area", path: "/service-area" },
          { name: city.name, path: copy.path },
        ]}
        eyebrow={city.region}
      >
        <QuoteButton />
        <CallButton location={`city-${city.slug}`} />
      </PageIntro>

      <Section labelledBy="local" tone="white">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <SectionHeading id="local">What should {city.name} homeowners know about their gutters?</SectionHeading>
          <ul className="grid gap-4">
            {city.localNotes.map((note) => (
              <li key={note} className="flex gap-3 text-lg">
                <CheckIcon className="mt-1 size-5 shrink-0 text-orange" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {faqs.length > 0 ? (
        <Section labelledBy="city-faq" tone="cream">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <SectionHeading id="city-faq">Gutter cleaning questions</SectionHeading>
            <FaqAccordion items={faqs} defaultOpen />
          </div>
        </Section>
      ) : null}

      <Section labelledBy="city-more" tone="deep">
        <SectionHeading id="city-more">More from Golden Gate Gutters</SectionHeading>
        <ul className="mt-6 grid gap-3 text-lg">
          {service ? (
            <li>
              <Link href={`/services/${service.slug}`} className={textLink}>
                How our residential gutter cleaning works
              </Link>
            </li>
          ) : null}
          {nearby.map((c) => (
            <li key={c.slug}>
              <Link href={`/service-area/${c.slug}`} className={textLink}>
                Gutter cleaning in {c.name}
              </Link>
            </li>
          ))}
          {guides.slice(0, 2).map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}`} className={textLink}>
                {g.title}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/faq" className={textLink}>
              Gutter cleaning FAQ
            </Link>
          </li>
        </ul>
      </Section>

      <CtaBand location={`city-${city.slug}-cta`} heading={`Gutter cleaning in ${city.name}`} />
    </>
  );
}
