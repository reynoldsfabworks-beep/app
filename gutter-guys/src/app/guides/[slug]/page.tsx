import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { business } from "@config/business";
import { enabledServices } from "@config/services";
import { Sections } from "@/components/content/Blocks";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { JsonLd } from "@/components/seo/JsonLd";
import { EstimatorTool, PriceTable } from "@/components/tools/EstimatorSection";
import { RainReadyChecklist } from "@/components/tools/RainReadyChecklist";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { getGuide, guides } from "@/content/guides";
import { pricesVisible } from "@/lib/format";
import { articleSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/site";

// The whole page depends on the slug, so a shared App Shell would be empty.
export const instant = false;

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.metaTitle,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    type: "article",
    publishedTime: guide.datePublished,
    modifiedTime: guide.dateModified,
  });
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();

  const services = enabledServices.filter((s) => guide.services.includes(s.slug));
  const related = guide.related.map(getGuide).filter((g) => g !== undefined);

  return (
    <>
      <JsonLd data={articleSchema(guide)} />
      <article>
        <PageIntro
          heading={guide.title}
          answer={guide.answer}
          eyebrow={`Guide · ${business.name}`}
          lastUpdated={guide.dateModified}
          trail={[
            { name: "Guides", path: "/guides" },
            { name: guide.metaTitle, path: `/guides/${guide.slug}` },
          ]}
        />

        <div className="bg-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.8fr_1fr]">
            <div className="prose-gg max-w-3xl [&>h2:first-child]:mt-0">
              <Sections sections={guide.sections} />
              {guide.priceTable && pricesVisible() ? (
                <>
                  <h2>What does {business.name} charge?</h2>
                  <PriceTable />
                </>
              ) : null}
              <p className="text-sm text-steel">
                Published <time dateTime={guide.datePublished}>{formatDate(guide.datePublished)}</time> by {business.name}.
              </p>
            </div>

            <aside className="grid content-start gap-8 lg:sticky lg:top-6 lg:self-start" aria-label="Next steps">
              <div className="surface-dark rounded-card bg-navy p-6 text-white">
                <h2 className="text-2xl">Need a hand?</h2>
                <p className="mt-3 text-steel-light">
                  {business.name} cleans gutters for homes across the {business.region}.
                </p>
                <div className="mt-5 grid gap-3">
                  <CallButton location={`guide-${guide.slug}`} />
                  <QuoteButton tone="dark" />
                </div>
              </div>
              {services.length > 0 ? (
                <nav aria-labelledby="guide-services" className="rounded-card bg-off-white p-6">
                  <h2 id="guide-services" className="text-xl">
                    Related services
                  </h2>
                  <ul className="mt-3 grid gap-2">
                    {services.map((s) => (
                      <li key={s.slug}>
                        <Link href={`/services/${s.slug}`} className="underline underline-offset-4">
                          {s.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}
              {related.length > 0 ? (
                <nav aria-labelledby="guide-related" className="rounded-card bg-off-white p-6">
                  <h2 id="guide-related" className="text-xl">
                    Related guides
                  </h2>
                  <ul className="mt-3 grid gap-2">
                    {related.map((r) => (
                      <li key={r.slug}>
                        <Link href={`/guides/${r.slug}`} className="underline underline-offset-4">
                          {r.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}
            </aside>
          </div>
        </div>
      </article>

      {guide.tool === "checklist" ? (
        <section aria-label="Rain-ready checklist" className="bg-white pb-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <RainReadyChecklist />
          </div>
        </section>
      ) : null}
      {guide.tool === "estimator" ? (
        <Section id="estimate" heading="What would your home cost?" tone="off-white">
          <EstimatorTool />
        </Section>
      ) : null}

      <CtaBand location={`guide-${guide.slug}-cta`} />
    </>
  );
}
