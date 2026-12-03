import type { Metadata } from "next";
import Link from "next/link";
import { pages } from "@/content/pages";
import { business } from "@/content/business";
import { confirmedServices } from "@/content/services";
import { pageMetadata } from "@/lib/seo";
import { localBusinessSchema } from "@/lib/schema";
import { absoluteUrl, formatDate } from "@/lib/site";
import { confirmedCities, formatList } from "@/lib/cities";
import { siteConfig } from "@/content/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section, SectionHeading } from "@/components/layout/Section";
import { CtaBand } from "@/components/layout/CtaBand";
import { CallLink } from "@/components/ui/CallLink";

export const metadata: Metadata = pageMetadata(pages.about);

/** Only facts that exist in business.ts are listed. Nothing is filled in by guesswork. */
function businessFacts() {
  const cities = confirmedCities();
  const facts: { term: string; detail: React.ReactNode }[] = [
    { term: "Business name", detail: business.name },
    { term: "Service", detail: formatList(confirmedServices.map((s) => s.name.toLowerCase())).replace(/^./, (c) => c.toUpperCase()) + " for homes" },
    {
      term: "Service area",
      detail: cities.length > 0 ? `${formatList(cities.map((c) => c.name))}, in the ${business.areaName}` : business.areaName,
    },
    {
      term: "Phone",
      detail: (
        <CallLink location="about-facts" className="underline decoration-orange decoration-2 underline-offset-4">
          {business.phone.display}
        </CallLink>
      ),
    },
    { term: "Website", detail: <a href={absoluteUrl("/")} className="underline underline-offset-4">{business.domain}</a> },
  ];
  if (business.email) facts.push({ term: "Email", detail: <a href={`mailto:${business.email}`} className="underline underline-offset-4">{business.email}</a> });
  if (business.hours?.length) facts.push({ term: "Hours", detail: business.hours.map((h) => `${h.days.join(", ")}: ${h.opens} to ${h.closes}`).join("; ") });
  if (business.license) {
    facts.push({
      term: business.license.label,
      detail: business.license.verifyUrl ? (
        <a href={business.license.verifyUrl} className="underline underline-offset-4">{business.license.number}</a>
      ) : (
        business.license.number
      ),
    });
  }
  if (business.insurance) facts.push({ term: "Insurance", detail: business.insurance });
  if (business.yearsInBusiness) facts.push({ term: "Years in business", detail: String(business.yearsInBusiness) });
  if (business.sameAs.length) {
    facts.push({
      term: "Find us on",
      detail: (
        <ul className="grid gap-1">
          {business.sameAs.map((url) => (
            <li key={url}>
              <a href={url} className="underline underline-offset-4" rel="me">{new URL(url).hostname.replace(/^www\./, "")}</a>
            </li>
          ))}
        </ul>
      ),
    });
  }
  return facts;
}

export default function AboutPage() {
  const facts = businessFacts();
  return (
    <>
      <JsonLd data={localBusinessSchema()} />
      <PageIntro heading={pages.about.heading} answer={pages.about.answer} trail={[{ name: "About", path: "/about" }]} />

      {business.aboutStory?.length ? (
        <Section labelledBy="story" tone="white">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <SectionHeading id="story">Who is Golden Gate Gutters?</SectionHeading>
            <div className="prose-gg">
              {business.aboutStory.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </Section>
      ) : null}

      <Section labelledBy="facts" tone="deep">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <SectionHeading id="facts">Business facts</SectionHeading>
            <p className="mt-4 text-muted">
              Last updated <time dateTime={siteConfig.lastUpdated}>{formatDate(siteConfig.lastUpdated)}</time>
            </p>
          </div>
          <dl className="divide-y divide-line rounded-card border border-line bg-white">
            {facts.map((f) => (
              <div key={f.term} className="grid gap-1 px-5 py-4 sm:grid-cols-[11rem_1fr] sm:gap-4">
                <dt className="text-sm uppercase tracking-[0.12em] text-muted">{f.term}</dt>
                <dd className="text-lg text-navy">{f.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section labelledBy="how-we-work" tone="cream">
        <SectionHeading id="how-we-work">How do we work?</SectionHeading>
        <p className="mt-4 max-w-2xl text-lg">
          Tell us about your home with our{" "}
          <Link href="/quote" className="underline decoration-orange decoration-2 underline-offset-4">
            quote form
          </Link>{" "}
          or by phone. We follow up with a quote, and if it works for you, we pick a time and clear your gutters. Read more about our{" "}
          <Link href="/services/gutter-cleaning" className="underline decoration-orange decoration-2 underline-offset-4">
            residential gutter cleaning
          </Link>
          .
        </p>
      </Section>

      <CtaBand location="about-cta" />
    </>
  );
}
