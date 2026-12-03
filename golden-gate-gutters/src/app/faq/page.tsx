import type { Metadata } from "next";
import Link from "next/link";
import { pages } from "@/content/pages";
import { faqLastUpdated, getFaqs } from "@/content/faq";
import { publishedGuides } from "@/content/guides";
import { pageMetadata } from "@/lib/seo";
import { faqSchema } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageIntro } from "@/components/layout/PageIntro";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { CtaBand } from "@/components/layout/CtaBand";
import { QuoteButton } from "@/components/ui/buttons";

export const metadata: Metadata = pageMetadata(pages.faq);

export default function FaqPage() {
  const faqs = getFaqs();
  const guides = publishedGuides();
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />
      <PageIntro
        heading={pages.faq.heading}
        answer={pages.faq.answer}
        trail={[{ name: "FAQ", path: "/faq" }]}
        lastUpdated={faqLastUpdated}
      >
        <QuoteButton />
      </PageIntro>

      <section aria-label="Frequently asked questions" className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.7fr_1fr]">
          <FaqAccordion items={faqs} headingLevel={2} defaultOpen />
          <aside aria-labelledby="faq-related" className="lg:sticky lg:top-6 lg:self-start">
            <h2 id="faq-related" className="text-2xl text-navy">
              Related
            </h2>
            <ul className="mt-4 grid gap-3">
              <li>
                <Link href="/services/gutter-cleaning" className="text-navy underline decoration-orange decoration-2 underline-offset-4">
                  Residential gutter cleaning
                </Link>
              </li>
              <li>
                <Link href="/service-area" className="text-navy underline decoration-orange decoration-2 underline-offset-4">
                  Our service area
                </Link>
              </li>
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="text-navy underline decoration-orange decoration-2 underline-offset-4">
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <CtaBand location="faq-cta" heading="Still have a question?" body="Call us, or send a few details about your home and we will follow up." />
    </>
  );
}
