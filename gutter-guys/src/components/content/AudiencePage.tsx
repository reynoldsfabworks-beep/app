import { Sections } from "@/components/content/Blocks";
import { FaqList } from "@/components/content/FaqList";
import { OfferPrices } from "@/components/content/OfferPrices";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { JsonLd } from "@/components/seo/JsonLd";
import { QuoteForm } from "@/components/tools/QuoteForm";
import {
  CallButton,
  MainActions,
  QuoteButton,
  TextButton,
} from "@/components/ui/buttons";
import Link from "next/link";
import { enabledServices } from "@config/services";
import { getAudience, type Audience } from "@/content/audiences";
import { getFaqsById } from "@/content/faq";
import { pages } from "@/content/pages";
import { jobsOnline } from "@/lib/cta";
import { pricesVisible } from "@/lib/format";
import { faqSchema } from "@/lib/schema";

/**
 * A page for one kind of customer (agents, landlords, storefronts, HOAs):
 * the answer, what we do for them, prices from config, questions and a call
 * to action. Storefronts and HOAs are quoted, so they get the photo form
 * instead of prices, and their buttons lead there instead of to home
 * booking.
 */
export function AudiencePage({
  audienceKey,
}: {
  audienceKey: Audience["key"];
}) {
  const a = getAudience(audienceKey);
  const copy = pages[a.key];
  const faqs = getFaqsById(a.faqIds);
  const quote = a.quote;
  const quoted = quote !== undefined;
  const formId = `${a.key}-quote`;
  const prices = !quoted && pricesVisible();
  const seeAlso = (a.seeAlso ?? []).flatMap(
    (slug) => enabledServices.find((s) => s.slug === slug) ?? [],
  );

  const quotedActions = (tone: "light" | "dark", location: string) => (
    <>
      <CallButton location={location} />
      <QuoteButton tone={tone} href={`#${formId}`}>
        {quote?.button}
      </QuoteButton>
      <TextButton tone={tone} location={`${location}-text`} />
    </>
  );

  return (
    <>
      {faqs.length > 0 ? <JsonLd data={faqSchema(faqs)} /> : null}
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[{ name: copy.heading, path: copy.path }]}
      >
        {quoted ? (
          quotedActions("dark", `${a.key}-intro`)
        ) : (
          <MainActions location={`${a.key}-intro`} service={a.service} />
        )}
      </PageIntro>

      <div className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="prose-gg max-w-3xl [&>section:first-child>h2]:mt-0">
            <Sections sections={a.sections} />
            {prices ? (
              <section aria-labelledby={`${a.key}-prices`} className="contents">
                <h2 id={`${a.key}-prices`}>What does it cost?</h2>
                <p>
                  {jobsOnline()
                    ? "Starting prices for each job. Your exact price shows when you book, before you pay anything."
                    : "Starting prices for each job. We confirm your exact price before any work starts."}
                </p>
                <OfferPrices ids={a.offers} />
              </section>
            ) : null}
            {seeAlso.length > 0 ? (
              <section
                aria-labelledby={`${a.key}-see-also`}
                className="contents"
              >
                <h2 id={`${a.key}-see-also`}>More about each job</h2>
                <ul>
                  {seeAlso.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`}>{s.name}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>
      </div>

      {quote ? (
        <Section
          id={formId}
          heading={quote.heading}
          intro={quote.intro}
          tone="off-white"
        >
          <div className="max-w-2xl">
            <QuoteForm source={quote.source} defaultService={a.service} />
          </div>
        </Section>
      ) : null}

      {faqs.length > 0 ? (
        <Section
          id="faq"
          heading="Questions"
          tone={quoted ? "white" : "off-white"}
        >
          <FaqList items={faqs} />
        </Section>
      ) : null}

      <CtaBand
        location={`${a.key}-cta`}
        heading={a.cta.heading}
        body={a.cta.body}
        service={a.service}
        actions={quoted ? quotedActions("dark", `${a.key}-cta`) : undefined}
      />
    </>
  );
}
