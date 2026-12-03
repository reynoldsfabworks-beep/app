import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGuide, publishedGuides } from "@/content/guides";
import { pageMetadata } from "@/lib/seo";
import { articleSchema } from "@/lib/schema";
import { liveLinks } from "@/lib/nav";
import { formatDate } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageIntro } from "@/components/layout/PageIntro";
import { CtaBand } from "@/components/layout/CtaBand";
import { QuoteButton } from "@/components/ui/buttons";

/** Placeholder keeps the build valid when every guide is a hidden draft. */
const PLACEHOLDER = "__no-published-guides__";

// The whole page depends on the URL slug, so a shared App Shell would be empty.
// Navigation waits for this page's prerendered HTML instead (still fully static).
export const instant = false;

export function generateStaticParams() {
  const guides = publishedGuides();
  return guides.length > 0 ? guides.map((g) => ({ slug: g.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.metaTitle,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    type: "article",
    publishedTime: guide.datePublished,
    modifiedTime: guide.dateModified,
    // Drafts are only visible outside production; keep them out of search anyway.
    noindex: guide.draft,
  });
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const related = liveLinks(guide.related);

  return (
    <>
      <JsonLd data={articleSchema(guide)} />
      <article>
        <PageIntro
          heading={guide.title}
          answer={guide.answer}
          trail={[
            { name: "Guides", path: "/guides" },
            { name: guide.metaTitle, path: `/guides/${guide.slug}` },
          ]}
          lastUpdated={guide.dateModified}
          eyebrow="Guide"
        >
          {guide.draft ? (
            <p className="w-full rounded-md border-2 border-dashed border-orange bg-white px-4 py-3 text-navy">
              <strong className="uppercase tracking-wide">Draft:</strong> waiting for owner review. This notice and page only appear outside production.
            </p>
          ) : null}
        </PageIntro>

        <div className="bg-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.8fr_1fr]">
            <div className="prose-gg max-w-3xl">
              {guide.sections.map((section) => (
                <section key={section.heading} className="mt-12 first:mt-0">
                  <h2 className="text-3xl text-navy sm:text-4xl">{section.heading}</h2>
                  {section.ordered && section.list ? (
                    <ol>
                      {section.list.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ol>
                  ) : null}
                  {section.paragraphs?.map((p) => (
                    <p key={p} className="mt-4">
                      {p}
                    </p>
                  ))}
                  {!section.ordered && section.list ? (
                    <ul>
                      {section.list.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
              <p className="mt-12 text-sm text-muted">
                Published <time dateTime={guide.datePublished}>{formatDate(guide.datePublished)}</time>. Last updated{" "}
                <time dateTime={guide.dateModified}>{formatDate(guide.dateModified)}</time>.
              </p>
            </div>

            <aside aria-labelledby="guide-next" className="lg:sticky lg:top-6 lg:self-start">
              <div className="rounded-card border-2 border-navy bg-cream p-6">
                <h2 id="guide-next" className="text-2xl text-navy">
                  Need a hand?
                </h2>
                <p className="mt-3">Golden Gate Gutters cleans gutters for homes around the Bay Area.</p>
                <div className="mt-5">
                  <QuoteButton />
                </div>
              </div>
              {related.length > 0 ? (
                <div className="mt-8">
                  <h2 className="text-2xl text-navy">Related</h2>
                  <ul className="mt-3 grid gap-3">
                    {related.map((r) => (
                      <li key={r.href}>
                        <Link href={r.href} className="text-navy underline decoration-orange decoration-2 underline-offset-4">
                          {r.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </aside>
          </div>
        </div>
      </article>
      <CtaBand location="guide-cta" />
    </>
  );
}
