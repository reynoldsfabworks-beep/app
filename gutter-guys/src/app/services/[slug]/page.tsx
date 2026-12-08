import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { beforeAfter, jobPhotos } from "@config/photos";
import { enabledServices, getService } from "@config/services";
import { Sections } from "@/components/content/Blocks";
import { FaqList } from "@/components/content/FaqList";
import { MembershipNote } from "@/components/content/MembershipNote";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { JsonLd } from "@/components/seo/JsonLd";
import { BeforeAfterSlider } from "@/components/tools/BeforeAfterSlider";
import { PhotoSlot } from "@/components/tools/PhotoSlot";
import { MainActions } from "@/components/ui/buttons";
import { CheckIcon } from "@/components/ui/icons";
import { getFaqsById } from "@/content/faq";
import { getGuide } from "@/content/guides";
import { brandLine, serviceBrandLine } from "@/content/pages";
import { serviceKeywords } from "@/content/keywords";
import { serviceContent } from "@/content/services";
import { faqSchema, serviceSchema } from "@/lib/schema";
import { ctaFor, jobsOnline } from "@/lib/cta";
import { pageMetadata, withPrice } from "@/lib/seo";
import { startingPriceFor } from "@/lib/startingPrice";
import {
  hasServicePrice,
  ServicePrice,
} from "@/components/content/ServicePrice";
import { showPlaceholders } from "@/lib/site";

/** Keeps the build valid if every service is switched off. */
const PLACEHOLDER = "__none__";

// The whole page depends on the slug, so a shared App Shell would be empty.
export const instant = false;

export function generateStaticParams() {
  const slugs = enabledServices
    .filter((s) => serviceContent[s.slug])
    .map((s) => ({ slug: s.slug }));
  return slugs.length > 0 ? slugs : [{ slug: PLACEHOLDER }];
}

/**
 * Other services to show on a service page: gutter pages show the other
 * gutter work plus windows (often done on the same visit); lighting and
 * repair pages show gutter cleaning, then the other lighting and repair
 * jobs; cleaning pages show gutter cleaning, then the other cleaning jobs.
 */
function relatedServices(slug: string): string[] {
  const group = getService(slug)?.group;
  const inGroups = (groups: string[]) =>
    enabledServices.filter((s) => groups.includes(s.group)).map((s) => s.slug);
  if (group === "gutters") return [...inGroups(["gutters"]), "window-cleaning"];
  if (group === "lighting" || group === "repairs")
    return ["gutter-cleaning", ...inGroups(["lighting", "repairs"])];
  return ["gutter-cleaning", ...inGroups(["home", "concrete", "yard"])];
}

function load(slug: string) {
  const service = getService(slug);
  const content = serviceContent[slug];
  return service && content ? { service, content } : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/services/[slug]">): Promise<Metadata> {
  const data = load((await params).slug);
  if (!data) return {};
  const slug = data.service.slug;
  return pageMetadata({
    ...withPrice(
      { title: data.content.title, description: data.content.description },
      startingPriceFor(slug),
      jobsOnline() && ctaFor(slug).href.startsWith("/book"),
    ),
    path: `/services/${slug}`,
    keywords: serviceKeywords(data.service),
  });
}

export default async function ServicePage({
  params,
}: PageProps<"/services/[slug]">) {
  const data = load((await params).slug);
  if (!data) notFound();
  const { service, content } = data;
  const hasPrice = hasServicePrice(service.slug);
  const faqs = getFaqsById(content.faqIds);
  const guides = content.guides.map(getGuide).filter((g) => g !== undefined);
  const photos = jobPhotos.slice(0, 3);
  const showShowcase =
    content.showcase && (beforeAfter || photos.length > 0 || showPlaceholders);

  return (
    <>
      <JsonLd data={serviceSchema(service, content.answer)} />
      {faqs.length > 0 ? <JsonLd data={faqSchema(faqs)} /> : null}

      <PageIntro
        heading={content.heading}
        answer={content.answer}
        eyebrow={
          service.group === "gutters"
            ? brandLine
            : serviceBrandLine(service.noun)
        }
        trail={[
          { name: "Services", path: "/services" },
          { name: service.name, path: `/services/${service.slug}` },
        ]}
      >
        <MainActions
          location={`service-${service.slug}`}
          service={service.slug}
        />
      </PageIntro>

      <Section id="includes" heading={`What does ${service.noun} include?`}>
        {/* On wide screens the signs sit under the list and the price box
            beside both; on phones the price comes right after the list. */}
        <div className="grid content-start items-start gap-10 lg:grid-cols-2">
          <ul className="grid content-start gap-3 lg:col-start-1 lg:row-start-1">
            {content.includes.map((item) => (
              <li key={item} className="flex gap-3 text-lg">
                <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-sky">
                  <CheckIcon className="size-4" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          {hasPrice ? (
            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <ServicePrice slug={service.slug} />
            </div>
          ) : null}
          <div
            className={`rounded-card bg-off-white p-6 ${hasPrice ? "lg:col-start-1 lg:row-start-2" : "lg:col-start-2 lg:row-start-1"}`}
          >
            <h3 className="text-xl">When do you need {service.noun}?</h3>
            <ul className="mt-4 grid list-disc gap-2 pl-5 text-lg marker:text-navy">
              {content.signs.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            {content.excludes ? (
              <>
                <h3 className="mt-6 text-xl">What is not included?</h3>
                <ul className="mt-3 grid list-disc gap-2 pl-5 text-lg">
                  {content.excludes.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        </div>
        <MembershipNote service={service.slug} className="mt-8 max-w-3xl text-lg" />
      </Section>

      <Section
        id="how"
        heading={`How does ${service.noun} work?`}
        tone="off-white"
      >
        <HowItWorks steps={content.steps} />
      </Section>

      <section aria-label={`More about ${service.noun}`} className="bg-white">
        <div className="prose-gg mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 [&>h2:first-child]:mt-0">
          <Sections sections={content.sections} />
        </div>
      </section>

      {showShowcase ? (
        <Section
          id="results"
          heading="What does a cleaned gutter look like?"
          tone="off-white"
        >
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            {beforeAfter || showPlaceholders ? (
              <BeforeAfterSlider pair={beforeAfter} />
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {photos.length > 0
                ? photos.map((p) => (
                    <PhotoSlot key={p.src} photo={p} label={p.alt} />
                  ))
                : showPlaceholders
                  ? [
                      "gutter full of leaves",
                      "cleaned gutter and downspout",
                    ].map((l) => <PhotoSlot key={l} label={l} />)
                  : null}
            </div>
          </div>
        </Section>
      ) : null}

      {faqs.length > 0 ? (
        <Section id="faq" heading={`Questions about ${service.noun}`}>
          <FaqList items={faqs} />
        </Section>
      ) : null}

      <Section
        id="related"
        heading={
          guides.length > 0 ? "Related services and guides" : "Related services"
        }
        tone="off-white"
      >
        <ServicesGrid
          exclude={service.slug}
          only={relatedServices(service.slug)}
          withHandyman={service.group !== "gutters"}
        />
        {guides.length > 0 ? (
          <ul className="mt-8 grid gap-2">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/guides/${g.slug}`}
                  className="text-lg font-semibold underline decoration-2 underline-offset-4"
                >
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </Section>

      <CtaBand
        location={`service-${service.slug}-cta`}
        service={service.slug}
        {...(content.cta ?? {})}
      />
    </>
  );
}
