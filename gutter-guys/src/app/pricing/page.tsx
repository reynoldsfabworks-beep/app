import Link from "next/link";
import { business } from "@config/business";
import { homeZones, offers, tripFees } from "@config/offers";
import { enabledServices } from "@config/services";
import { BlockView } from "@/components/content/Blocks";
import { FaqList } from "@/components/content/FaqList";
import { MembershipNote } from "@/components/content/MembershipNote";
import { WaysToSave } from "@/components/content/WaysToSave";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { JsonLd } from "@/components/seo/JsonLd";
import { PriceTable } from "@/components/tools/PriceTable";
import { MainActions } from "@/components/ui/buttons";
import { getFaqsById } from "@/content/faq";
import { getGuide } from "@/content/guides";
import { pages } from "@/content/pages";
import { jobsOnline } from "@/lib/cta";
import {
  formatMoney,
  guardStartingPrice,
  pricesVisible,
  rateLine,
} from "@/lib/format";
import { dollars, fromPrice, priceLines } from "@/lib/jobPrice";
import { membershipShown } from "@/lib/membership";
import { faqSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { zoneMiles } from "@/lib/zipZones";

const copy = pages.pricing;

export const metadata = pageMetadata(copy);

export default function PricingPage() {
  const showPrices = pricesVisible();
  const online = jobsOnline();
  const pricing = business.pricing;
  const factors = getGuide("gutter-cleaning-cost-bay-area")?.sections.find(
    (s) => s.heading.startsWith("What affects"),
  );
  const guardsFrom = guardStartingPrice();
  const guards = guardsFrom === null ? undefined : pricing.guards;
  const faqs = getFaqsById([
    "cost",
    "trip-fee",
    "save",
    "pay",
    "guard-cost",
    "quote",
  ]);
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
  // Offers for services that are turned off are left out.
  // Quiet jobs are booked from the services page only.
  const shown = offers.filter(
    (o) =>
      !o.quiet &&
      (!o.service || enabledServices.some((s) => s.slug === o.service)),
  );
  const others = shown.filter((o) => o.id !== "gutter-cleaning");
  const bookHref = (id: string) => (online ? `/book?offer=${id}` : "/quote");
  const nearMiles = zoneMiles[Math.max(...homeZones) - 1];
  const zones = ([1, 2, 3, 4] as const).map((z) => ({
    miles:
      z === 1
        ? `Up to ${zoneMiles[0]} miles`
        : `${zoneMiles[z - 2]} to ${zoneMiles[z - 1]} miles`,
    fee: tripFees[z] > 0 ? dollars(tripFees[z]) : "No trip fee",
  }));

  return (
    <>
      <JsonLd data={faqSchema(faqs)} />
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[{ name: "Pricing", path: copy.path }]}
      >
        <MainActions location="pricing-intro" />
      </PageIntro>

      {showPrices ? (
        <Section
          id="at-a-glance"
          heading="Starting prices"
          intro={
            online
              ? "The lowest price for each job. Your exact price shows when you book, before you pay anything."
              : "The lowest price for each job. We confirm your exact price before any work starts."
          }
          tone={nextTone()}
        >
          <div
            className="table-wrap"
            role="region"
            aria-label="Starting price for each job"
            tabIndex={0}
          >
            <table className="w-full text-left">
              <caption className="sr-only">
                Starting prices for each service
              </caption>
              <thead>
                <tr className="border-b-2 border-navy">
                  <th scope="col" className="py-3 pr-4">
                    Service
                  </th>
                  <th scope="col" className="py-3 pr-4">
                    From
                  </th>
                  <th scope="col" className="py-3">
                    How it is priced
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((o) => (
                  <tr key={o.id} className="border-b border-line">
                    <th scope="row" className="py-3 pr-4 font-semibold">
                      <Link href={bookHref(o.id)} className="underline">
                        {o.name}
                      </Link>
                    </th>
                    <td className="py-3 pr-4 font-display text-lg whitespace-nowrap">
                      {dollars(fromPrice(o))}
                    </td>
                    <td className="py-3">{o.blurb}</td>
                  </tr>
                ))}
                {guards && guardsFrom !== null ? (
                  <tr className="border-b border-line">
                    <th scope="row" className="py-3 pr-4 font-semibold">
                      <Link
                        href="/services/gutter-guard-installation"
                        className="underline"
                      >
                        Gutter guards
                      </Link>
                    </th>
                    <td className="py-3 pr-4 font-display text-lg whitespace-nowrap">
                      {formatMoney(guardsFrom)}
                    </td>
                    <td className="py-3">
                      By home size and stories, cleaning included.
                    </td>
                  </tr>
                ) : null}
                {onSite.map((s) => (
                  <tr key={s.slug} className="border-b border-line">
                    <th scope="row" className="py-3 pr-4 font-semibold">
                      <Link href={`/services/${s.slug}`} className="underline">
                        {s.noun[0].toUpperCase() + s.noun.slice(1)}
                      </Link>
                    </th>
                    <td className="py-3 pr-4">Quoted</td>
                    <td className="py-3">
                      Priced after we see the job, in photos or in person.
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      ) : null}

      {showPrices ? (
        <Section
          id="ranges"
          heading="What does gutter cleaning cost?"
          intro={
            online
              ? "Typical totals for one cleaning by home size, before extras. Enter your home's size when you book for your exact price."
              : "Typical ranges for a standard cleaning. Your quote may be higher or lower after we see the home."
          }
          tone={nextTone()}
        >
          <PriceTable />
          <p className="mt-4 max-w-3xl">
            Priced at {rateLine(pricing.perSqFt)}, with a{" "}
            {formatMoney(pricing.minimumJob)} minimum.
          </p>
          {addOns.length > 0 ? (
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

      {showPrices && others.length > 0 ? (
        <Section
          id="other-services"
          heading="What do the other services cost?"
          tone={nextTone()}
        >
          <ul className="grid gap-6 md:grid-cols-2">
            {others.map((o) => {
              const l = priceLines(o);
              return (
                <li
                  key={o.id}
                  className="flex flex-col rounded-card border border-line bg-white p-6"
                >
                  <h3 className="flex flex-wrap items-baseline justify-between gap-x-4 text-xl">
                    <span>{o.name}</span>
                    <span className="font-display text-navy">
                      From {dollars(fromPrice(o))}
                    </span>
                  </h3>
                  <p className="mt-2 text-muted">{o.includes}</p>
                  <ul className="mt-3 grid list-disc gap-1 pl-5">
                    {[...l.basis, ...l.extras, ...l.plans].map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <p className="mt-auto pt-4">
                    <Link
                      href={bookHref(o.id)}
                      className="font-semibold underline"
                    >
                      {online ? "See your price and book" : "Get a quote"}
                      <span className="sr-only">: {o.name.toLowerCase()}</span>
                    </Link>
                  </p>
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null}

      {showPrices && online ? (
        <Section id="save" heading="How can I pay less?" tone={nextTone()}>
          <WaysToSave className="max-w-3xl text-lg" sameVisit />
          <p className="mt-6 text-lg">
            <Link href={pages.plans.path} className="font-semibold underline">
              See every repeat plan and what each visit costs
            </Link>
          </p>
        </Section>
      ) : null}

      {membershipShown() ? (
        <Section
          id="membership"
          heading="Is there a monthly option?"
          tone={nextTone()}
        >
          <MembershipNote className="max-w-3xl text-lg" />
        </Section>
      ) : null}

      {showPrices ? (
        <Section
          id="trip-fee"
          heading="Is there a trip fee?"
          intro={`Only for homes more than ${nearMiles} miles from ${business.baseCity}, in a straight line to your ZIP code. ${online ? "The booking page adds it for you." : "We include it in your quote."} It is charged once per visit.`}
          tone={nextTone()}
        >
          <div
            className="table-wrap max-w-xl"
            role="region"
            aria-label="Trip fees"
            tabIndex={0}
          >
            <table className="w-full text-left">
              <caption className="sr-only">
                Trip fee by distance from {business.baseCity}
              </caption>
              <thead>
                <tr className="border-b-2 border-navy">
                  <th scope="col" className="py-3 pr-4">
                    Distance from {business.baseCity}
                  </th>
                  <th scope="col" className="py-3">
                    Trip fee
                  </th>
                </tr>
              </thead>
              <tbody>
                {zones.map((z) => (
                  <tr key={z.miles} className="border-b border-line">
                    <th scope="row" className="py-3 pr-4 font-normal">
                      {z.miles}
                    </th>
                    <td className="py-3">{z.fee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
