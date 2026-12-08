import Link from "next/link";
import { business } from "@config/business";
import {
  homeZones,
  membership,
  offers,
  plansEverywhereAtLeastWeeks,
  type Offer,
  type Plan,
} from "@config/offers";
import { enabledServices } from "@config/services";
import { BlockView } from "@/components/content/Blocks";
import { FaqList } from "@/components/content/FaqList";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { JsonLd } from "@/components/seo/JsonLd";
import { MainActions } from "@/components/ui/buttons";
import { getFaqsById } from "@/content/faq";
import { termsOfUse } from "@/content/legal";
import { pages } from "@/content/pages";
import { jobsOnline } from "@/lib/cta";
import { pricesVisible } from "@/lib/format";
import { dollars, planFromPrice } from "@/lib/jobPrice";
import { membershipFrom, membershipShown } from "@/lib/membership";
import { faqSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { zoneMiles } from "@/lib/zipZones";

const copy = pages.plans;

export const metadata = pageMetadata(copy);

/** Group heading for a plan's frequency. */
const howOften = (weeks: number): string =>
  weeks === 1
    ? "Every week"
    : weeks === 13
      ? "Every 3 months"
      : weeks === 26
        ? "Twice a year"
        : weeks === 52
          ? "Once a year"
          : `Every ${weeks} weeks`;

type Row = { offer: Offer; plan: Plan };

/**
 * Every repeat plan in config/offers.ts, grouped by how often it comes, with
 * the price of a visit, how plans work (the same list as the terms) and a
 * way to book. Nothing here is typed by hand, so it always matches the
 * booking form.
 */
export default function PlansPage() {
  const online = jobsOnline();
  const showPrices = pricesVisible();
  // Offers for services that are turned off are left out.
  const shown = offers.filter(
    (o) =>
      !o.quiet &&
      (o.plans?.length ?? 0) > 0 &&
      (!o.service || enabledServices.some((s) => s.slug === o.service)),
  );
  const groups = new Map<number, Row[]>();
  for (const offer of shown)
    for (const plan of offer.plans ?? [])
      groups.set(plan.everyWeeks, [
        ...(groups.get(plan.everyWeeks) ?? []),
        { offer, plan },
      ]);
  const byFrequency = [...groups.entries()].sort(([a], [b]) => a - b);
  const nearMiles = zoneMiles[Math.max(...homeZones) - 1];
  const terms = termsOfUse.sections.find((s) => s.id === "plans");
  const reminders = online && offers.some((o) => o.remindMonths);
  const faqs = getFaqsById(["save", "pay", "be-home"]);
  const bookHref = ({ offer, plan }: Row) =>
    online ? `/book?offer=${offer.id}&plan=${plan.id}` : "/quote";

  return (
    <>
      {faqs.length > 0 ? <JsonLd data={faqSchema(faqs)} /> : null}
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[{ name: "Repeat plans", path: copy.path }]}
      >
        <MainActions location="plans-intro" />
      </PageIntro>

      <Section
        id="every-plan"
        heading="Every plan, by how often we come"
        intro={
          showPrices
            ? online
              ? "Each price is the lowest for one visit on that plan. Your exact price shows when you book, and every visit on the plan costs that price."
              : "Each price is the lowest for one visit on that plan. We confirm your exact price before any work starts."
            : undefined
        }
        tone="white"
      >
        <div className="grid gap-12">
          {byFrequency.map(([weeks, rows]) => {
            const id = `every-${weeks}-weeks`;
            return (
              <section key={weeks} aria-labelledby={id}>
                <h3 id={id} className="text-2xl">
                  {howOften(weeks)}
                </h3>
                <p className="mt-1 text-steel">
                  {Math.round(52 / weeks) === 1
                    ? "1 visit a year"
                    : `${Math.round(52 / weeks)} visits a year`}
                  {weeks < plansEverywhereAtLeastWeeks
                    ? `, for homes within about ${nearMiles} miles of ${business.baseCity}`
                    : ""}
                  .
                </p>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {rows.map((r) => {
                    const off = Math.round((1 - r.plan.factor) * 100);
                    return (
                      <li
                        key={`${r.offer.id}-${r.plan.id}`}
                        className="flex flex-col rounded-card border border-line bg-white p-5"
                      >
                        <h4 className="text-lg font-semibold">
                          {r.offer.name}
                        </h4>
                        {r.plan.label !== howOften(weeks) ? (
                          <p className="text-steel">{r.plan.label}</p>
                        ) : null}
                        {showPrices ? (
                          <p className="mt-3 font-display text-2xl text-navy">
                            From {dollars(planFromPrice(r.offer, r.plan))}{" "}
                            <span className="font-sans text-base text-steel">
                              a visit
                            </span>
                          </p>
                        ) : null}
                        <p className="mt-1 text-muted">
                          {off > 0
                            ? `${off}% off a one-time visit`
                            : r.offer.planOnly
                              ? "Only sold as a plan"
                              : "Same price as a one-time visit"}
                        </p>
                        <p className="mt-auto pt-4">
                          <Link
                            href={bookHref(r)}
                            className="font-semibold underline"
                          >
                            {online ? "Book this plan" : "Ask about this plan"}
                            <span className="sr-only">
                              : {r.offer.name.toLowerCase()},{" "}
                              {r.plan.label.toLowerCase()}
                            </span>
                          </Link>
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </Section>

      {terms ? (
        <Section
          id="how-plans-work"
          heading="How do plans work?"
          intro="You never have to remember to book. Once you pick a plan, every visit is already on our calendar."
          tone="off-white"
        >
          <div className="prose-gg max-w-3xl">
            {terms.blocks.map((b, i) => (
              <BlockView key={i} block={b} />
            ))}
            <p>
              The same rules are in our{" "}
              <Link href={pages.terms.path}>terms of use</Link>.
            </p>
          </div>
        </Section>
      ) : null}

      {membershipShown() && membership ? (
        <Section
          id="membership"
          heading="Want it all on one monthly bill?"
          intro={`The home care membership covers gutters and windows twice a year, a yearly dryer vent cleaning and trash cans every 4 weeks, from ${dollars(membershipFrom())} a month.`}
          tone="white"
        >
          <p className="max-w-2xl text-lg">
            <Link
              href={pages.membership.path}
              className="font-semibold underline"
            >
              See what the membership covers
            </Link>
          </p>
        </Section>
      ) : null}

      {reminders ? (
        <Section
          id="not-ready"
          heading="Not ready for a plan?"
          intro="Book one visit and tick the box to get a text when the job is due again. We send that one text and nothing else."
          tone="white"
        >
          <p className="max-w-2xl text-lg">
            <Link href={pages.book.path} className="font-semibold underline">
              See your price and book one visit
            </Link>
          </p>
        </Section>
      ) : null}

      {faqs.length > 0 ? (
        <Section
          id="faq"
          heading="Questions"
          tone={reminders ? "off-white" : "white"}
        >
          <FaqList items={faqs} />
        </Section>
      ) : null}

      <CtaBand
        location="plans-cta"
        heading="Put your home on a schedule"
        body={
          online
            ? "Book your first visit online and pick how often. Every visit after that is already on the calendar."
            : `${business.phone.texts ? "Call or text" : "Call"} ${business.phone.display} to set up a plan.`
        }
        service=""
      />
    </>
  );
}
