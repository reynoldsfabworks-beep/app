import type { Metadata } from "next";
import Link from "next/link";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";
import { localBusinessSchema } from "@/lib/schema";
import { confirmedCities } from "@/lib/cities";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section, SectionHeading } from "@/components/layout/Section";
import { AreaCheck } from "@/components/area/AreaCheck";
import { CityList } from "@/components/area/CityList";
import { CtaBand } from "@/components/layout/CtaBand";
import { ArrowIcon } from "@/components/ui/icons";

export const metadata: Metadata = pageMetadata(pages.serviceArea);

export default function ServiceAreaPage() {
  const cities = confirmedCities();
  return (
    <>
      <JsonLd data={localBusinessSchema()} />
      <PageIntro
        heading={pages.serviceArea.heading}
        answer={pages.serviceArea.answer}
        trail={[{ name: "Service area", path: "/service-area" }]}
      />

      <Section labelledBy="check-area" tone="white">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <div>
            <SectionHeading id="check-area">Do we serve your area?</SectionHeading>
            <p className="mt-4 text-lg">
              Enter your ZIP code or street address. If we cannot confirm it here, send your details anyway and we will check by hand.
            </p>
          </div>
          <div className="rounded-card border border-line bg-cream p-6 sm:p-8">
            <AreaCheck />
          </div>
        </div>
      </Section>

      {cities.length > 0 ? (
        <Section labelledBy="cities" tone="deep">
          <SectionHeading id="cities">Cities we serve</SectionHeading>
          <div className="mt-10">
            <CityList cities={cities} />
          </div>
        </Section>
      ) : null}

      <Section labelledBy="area-next" tone="cream">
        <SectionHeading id="area-next">What happens next?</SectionHeading>
        <p className="mt-4 max-w-2xl text-lg">
          Send a few details about your home and we will follow up with a quote. You can also read how our residential gutter cleaning works.
        </p>
        <p className="mt-6">
          <Link
            href="/services/gutter-cleaning"
            className="inline-flex items-center gap-2 text-lg text-navy underline decoration-orange decoration-2 underline-offset-4"
          >
            Residential gutter cleaning <ArrowIcon className="size-5 text-orange" />
          </Link>
        </p>
      </Section>

      <CtaBand location="area-cta" />
    </>
  );
}
