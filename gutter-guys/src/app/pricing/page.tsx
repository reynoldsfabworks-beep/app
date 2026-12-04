import { business } from "@config/business";
import { enabledServices } from "@config/services";
import { BlockView } from "@/components/content/Blocks";
import { FaqList } from "@/components/content/FaqList";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { JsonLd } from "@/components/seo/JsonLd";
import { PriceTable } from "@/components/tools/PriceTable";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { getFaqsById } from "@/content/faq";
import { getGuide } from "@/content/guides";
import { pages } from "@/content/pages";
import {
  formatMoney,
  guardStartingPrice,
  pricesVisible,
  rateLine,
} from "@/lib/format";
import { faqSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const copy = pages.pricing;

export const metadata = pageMetadata(copy);

export default function PricingPage() {
  const showPrices = pricesVisible();
  const pricing = business.pricing;
  const factors = getGuide("gutter-cleaning-cost-bay-area")?.sections.find(
    (s) => s.heading.startsWith("What affects"),
  );
  const guardsFrom = guardStartingPrice();
  const guards = guardsFrom === null ? undefined : pricing.guards;
  const faqs = getFaqsById(["cost", "guard-cost", "quote", "photos"]);
  // Alternate white and off-white down the page.
  const tones = ["white", "off-white"] as const;
  let n = 0;
  const nextTone = () => tones[n++ % 2];
  const addOns = Object.entries(pricing.addOns).filter(([slug]) =>
    enabledServices.some((s) => s.slug === slug),
  );
  const onSite = enabledServices.filter((s) =>
    pricing.quotedOnSite.includes(s.slug),
  );

  return (
    <>
      <JsonLd data={faqSchema(faqs)} />
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[{ name: "Pricing", path: copy.path }]}
      >
        <CallButton location="pricing-intro" />
        <QuoteButton tone="dark" />
      </PageIntro>

      {showPrices ? (
        <Section
          id="ranges"
          heading="What does gutter cleaning cost?"
          intro="Typical ranges for a standard cleaning. Your quote may be higher or lower after we see the home."
          tone={nextTone()}
        >
          <PriceTable />
          <p className="mt-4 max-w-3xl">
            Priced at {rateLine(pricing.perSqFt)}, with a{" "}
            {formatMoney(pricing.minimumJob)} minimum.
          </p>
          {addOns.length > 0 || onSite.length > 0 ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {addOns.map(([slug, a]) => (
                <div key={slug} className="rounded-card bg-off-white p-5">
                  <h3 className="text-lg">{a.label}</h3>
                  <p className="mt-1 text-lg">
                    {formatMoney(a.price)}{" "}
                    {a.unit === "downspout" ? "per downspout" : "per home"}
                  </p>
                </div>
              ))}
              {onSite.map((s) => (
                <div key={s.slug} className="rounded-card bg-off-white p-5">
                  <h3 className="text-lg">{s.name}</h3>
                  <p className="mt-1 text-lg">
                    Quoted after we see the job, in photos or in person.
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </Section>
      ) : null}

      {guards ? (
        <Section
          id="guards"
          heading="What do gutter guards cost?"
          intro={`Gutter guards start at ${formatMoney(guardsFrom ?? guards.minimumJob)} and are priced by home size and stories, like a cleaning.`}
          tone={nextTone()}
        >
          <PriceTable kind="guards" />
          <p className="mt-4 max-w-3xl">
            Priced at {rateLine(guards.perSqFt)}. Small jobs have a{" "}
            {formatMoney(guards.minimumJob)} minimum.
            {guards.note ? ` ${guards.note}` : null}
          </p>
        </Section>
      ) : null}

      {factors ? (
        <Section
          id="factors"
          heading="What affects the price?"
          tone={nextTone()}
        >
          <div className="prose-gg max-w-3xl">
            {factors.blocks.map((b, i) => (
              <BlockView key={i} block={b} />
            ))}
          </div>
        </Section>
      ) : null}

      <Section id="faq" heading="Pricing questions" tone={nextTone()}>
        <FaqList items={faqs} />
      </Section>

      <CtaBand location="pricing-cta" />
    </>
  );
}
