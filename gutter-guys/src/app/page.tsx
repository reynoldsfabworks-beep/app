import Link from "next/link";
import { cacheLife } from "next/cache";
import { business } from "@config/business";
import { counties } from "@config/areas";
import { homePageServices } from "@config/services";
import { WaysToSave } from "@/components/content/WaysToSave";
import { FaqList } from "@/components/content/FaqList";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PromoCards } from "@/components/home/PromoCards";
import { ReviewsSection } from "@/components/home/Reviews";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { TrustStrip } from "@/components/home/TrustStrip";
import { CtaBand } from "@/components/layout/CtaBand";
import { Section } from "@/components/layout/Section";
import { JsonLd } from "@/components/seo/JsonLd";
import { QuickQuoteCard } from "@/components/tools/QuickQuote";
import { CallButton, QuoteButton, TextButton } from "@/components/ui/buttons";
import { CheckIcon } from "@/components/ui/icons";
import { TextLink } from "@/components/ui/TextLink";
import { getFaqsById } from "@/content/faq";
import { homeCopy, howItWorks, pages, whyChooseUs } from "@/content/pages";
import { homeNoteFor, homeSeasonFor } from "@/content/seasonal";
import { countyPath } from "@/lib/areas";
import { jobsOnline } from "@/lib/cta";
import { heroChoices, heroPrices } from "@/lib/heroChoices";
import { bayAreaMonth } from "@/lib/season";
import { showPlaceholders } from "@/lib/site";
import { publicPromos } from "@/lib/publicPromos";
import { publicReviews } from "@/lib/publicReviews";
import { faqSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const copy = pages.home;

export const metadata = pageMetadata(copy);

/** Month is read inside a cached function, so the page stays static and refreshes daily. */
async function currentMonth(): Promise<number> {
  "use cache";
  cacheLife("days");
  return bayAreaMonth(new Date());
}

/**
 * The home page, kept short: who we are, what we do, what customers say,
 * how it works, price and area, a few questions, then call or book.
 */
export default async function HomePage() {
  const reviews = await publicReviews();
  const promos = await publicPromos();
  const month = await currentMonth();
  const season = homeSeasonFor(month);
  const note = homeNoteFor(month);
  const choices = heroChoices(season);
  // Services in season first, then the rest in their usual order.
  const services = [
    ...season.featured.filter((s) => homePageServices.includes(s)),
    ...homePageServices.filter((s) => !season.featured.includes(s)),
  ];
  // Hours and insurance are already in the quick facts strip.
  const why = whyChooseUs()
    .filter(
      (w) =>
        w.title !== "Open 24 hours" && w.title !== business.insurance?.short,
    )
    .slice(0, 4);
  const faqs = getFaqsById(["cost", "book-online", "how-often", "areas"]);
  const coreCounties = counties.filter((c) => c.tier === "core");

  // Alternate white and off-white down the page, whatever is shown.
  const tones = ["white", "off-white"] as const;
  let n = 0;
  const nextTone = () => tones[n++ % 2];
  const servicesTone = nextTone();
  // The reviews section is hidden on the live site until there is one.
  const reviewsTone =
    reviews.length > 0 || showPlaceholders ? nextTone() : "white";

  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      <section
        aria-labelledby="hero-heading"
        className="surface-dark relative overflow-hidden bg-navy text-white"
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-4 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-20 lg:grid-cols-[1.3fr_1fr] lg:gap-x-10 lg:gap-y-8">
          <div className="lg:self-end">
            <h1
              id="hero-heading"
              className="text-[2.6rem] leading-[1.02] sm:text-6xl"
            >
              <span className="text-sky">{business.name},</span>{" "}
              {homeCopy.heroLine}
            </h1>
            <p className="mt-5 max-w-xl font-display text-xl text-white sm:text-2xl">
              {season.valueProp}
            </p>
          </div>
          {/* On phones the price card comes right after the headline. */}
          <QuickQuoteCard
            id="hero-quote"
            heading={jobsOnline() ? season.cardHeading : "Get your price"}
            intro={
              jobsOnline()
                ? heroPrices(choices) ||
                  "Pick the job and enter your ZIP code to see your price and open times."
                : "Pick the job and enter your ZIP code to start. You get a price before any work starts."
            }
            choices={choices}
            className="mx-auto w-full max-w-md lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center lg:justify-self-end"
          />
          <div className="grid gap-5 lg:self-start">
            <div className="flex flex-wrap gap-3">
              <CallButton
                location="hero"
                className="text-lg"
                outline={jobsOnline() ? "dark" : undefined}
              />
              <TextButton
                location="hero-text"
                tone="dark"
                className="text-lg"
              />
            </div>
            {note ? (
              <p className="max-w-xl text-lg text-steel-light">
                <span className="font-semibold text-white">{note.lead}:</span>{" "}
                {note.text}{" "}
                {note.offer && jobsOnline() ? (
                  <Link
                    href={`/book?offer=${note.offer}`}
                    className="font-semibold text-white underline"
                  >
                    See your price and book
                  </Link>
                ) : business.phone.texts ? (
                  <TextLink
                    location="hero-note"
                    body={note.textBody}
                    className="font-semibold text-white underline"
                  >
                    Text us a photo for a price
                  </TextLink>
                ) : (
                  <Link
                    href="/quote?service=handyman"
                    className="font-semibold text-white underline"
                  >
                    Ask for a price
                  </Link>
                )}
                .
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <TrustStrip />
      <PromoCards promos={promos} />

      <Section
        id="services"
        heading={homeCopy.servicesHeading}
        tone={servicesTone}
      >
        <ServicesGrid only={services} wide />
        <p className="mt-6">
          <Link href="/services" className="font-semibold underline">
            See all services
          </Link>
        </p>
      </Section>

      <ReviewsSection reviews={reviews} tone={reviewsTone} />

      <Section id="how" heading={homeCopy.howHeading} tone={nextTone()}>
        <HowItWorks steps={howItWorks} />
      </Section>

      {why.length > 0 ? (
        <Section id="why" heading={homeCopy.whyHeading} tone={nextTone()}>
          <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            {why.map((item) => (
              <li key={item.title} className="flex gap-4">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-sky text-navy">
                  <CheckIcon className="size-5" />
                </span>
                <span>
                  <span className="block font-display text-xl text-navy">
                    {item.title}
                  </span>
                  <span className="mt-1 block text-muted">{item.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section
        id="cost-area"
        heading={homeCopy.costAreaHeading}
        tone={nextTone()}
      >
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h3 className="text-2xl">{homeCopy.costHeading}</h3>
            <p className="mt-3 text-lg">{homeCopy.costBody}</p>
            <WaysToSave className="mt-5" />
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
              <QuoteButton />
              <Link href="/pricing" className="font-semibold underline">
                Full price list
              </Link>
            </div>
          </div>
          <div>
            <h3 className="text-2xl">{homeCopy.areasHeading}</h3>
            <p className="mt-3 text-lg" data-answer>
              {copy.answer}
            </p>
            <p className="mt-4">
              {coreCounties.map((c, i) => (
                <span key={c.slug}>
                  <Link href={countyPath(c)} className="underline">
                    {c.name.replace(/ County$/, "")}
                  </Link>
                  {i < coreCounties.length - 1 ? " · " : ""}
                </span>
              ))}
            </p>
            <p className="mt-4">
              <Link href="/service-areas" className="font-semibold underline">
                All cities we serve
              </Link>
            </p>
          </div>
        </div>
      </Section>

      <Section id="faq" heading={homeCopy.faqHeading} tone={nextTone()}>
        <FaqList items={faqs} />
        <p className="mt-6">
          <Link href="/faq" className="font-semibold underline">
            See all questions
          </Link>
        </p>
      </Section>

      <CtaBand location="home-cta" />
    </>
  );
}
