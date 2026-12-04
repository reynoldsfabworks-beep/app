import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { business } from "@config/business";
import { counties } from "@config/areas";
import { enabledServices } from "@config/services";
import { LocalCost } from "@/components/content/LocalCost";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { JsonLd } from "@/components/seo/JsonLd";
import { MainActions } from "@/components/ui/buttons";
import { countyContent } from "@/content/areas/counties";
import { placeKeywords } from "@/content/keywords";
import { countyPath, getCounty, siblingCounties } from "@/lib/areas";
import { countyNode, faqSchema, localServiceSchema } from "@/lib/schema";
import { jobsOnline } from "@/lib/cta";
import { pageMetadata, withPrice } from "@/lib/seo";
import { startingPriceFor } from "@/lib/startingPrice";

// The whole page depends on the county, so a shared App Shell would be empty.
export const instant = false;

export function generateStaticParams() {
  return counties.map((c) => ({ county: c.slug }));
}

function load(slug: string) {
  const county = getCounty(slug);
  const content = county ? countyContent[slug] : undefined;
  return county && content ? { county, content } : null;
}

const placeLabel = (name: string) => `${name}, CA`;

export async function generateMetadata({ params }: PageProps<"/service-areas/[county]">): Promise<Metadata> {
  const data = load((await params).county);
  if (!data) return {};
  return pageMetadata({
    ...withPrice(
      {
        title: `Gutter Cleaning in ${placeLabel(data.county.name)}`,
        description: `${data.content.description} Call ${business.phone.display}.`,
      },
      startingPriceFor("gutter-cleaning"),
      jobsOnline(),
    ),
    path: countyPath(data.county),
    keywords: placeKeywords(data.county.name),
  });
}

export default async function CountyPage({ params }: PageProps<"/service-areas/[county]">) {
  const data = load((await params).county);
  if (!data) notFound();
  const { county, content } = data;
  const name = county.name;
  const path = countyPath(county);

  const questions = {
    storms: `When is storm season in ${name}?`,
    trees: `Which trees fill gutters in ${name}?`,
    homes: `What kinds of homes are in ${name}?`,
    issues: `What gutter problems are common in ${name}?`,
    timing: `When should you schedule gutter cleaning in ${name}?`,
    cost: `How much does gutter cleaning cost in ${name}?`,
  };

  const faq = faqSchema([
    { id: "storms", question: questions.storms, answer: content.storms },
    { id: "timing", question: questions.timing, answer: [content.timing] },
  ]);

  return (
    <>
      <JsonLd
        data={localServiceSchema({
          name: `Gutter cleaning in ${placeLabel(name)}`,
          description: content.answer,
          path,
          area: countyNode(county),
        })}
      />
      <JsonLd data={faq} />

      <PageIntro
        heading={`Gutter cleaning in ${name}`}
        answer={content.answer}
        trail={[
          { name: "Service areas", path: "/service-areas" },
          { name, path },
        ]}
      >
        <MainActions
          location={`county-${county.slug}`}
          service="gutter-cleaning"
        />
      </PageIntro>

      <div className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.7fr_1fr]">
          <article className="prose-gg max-w-3xl [&>h2:first-child]:mt-0">
            <h2>{questions.storms}</h2>
            {content.storms.map((para) => (
              <p key={para}>{para}</p>
            ))}

            <h2>{questions.trees}</h2>
            <p>{content.treesIntro}</p>
            <ul>
              {content.trees.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>

            <h2>{questions.homes}</h2>
            {content.homes.map((para) => (
              <p key={para}>{para}</p>
            ))}

            <h2>{questions.issues}</h2>
            <ul>
              {content.issues.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>

            <h2>{questions.timing}</h2>
            <p>{content.timing}</p>

            <h2>{questions.cost}</h2>
            <LocalCost
              note={`The price for any home in ${name} depends on its size in square feet, its height, how much debris has built up and how easy the gutters are to reach.`}
              location={`county-${county.slug}-cost`}
            />
          </article>

          <aside className="grid content-start gap-8" aria-label={`More about ${name}`}>
            {county.cities.length > 0 ? (
              <nav aria-labelledby="county-cities" className="rounded-card bg-off-white p-6">
                <h2 id="county-cities" className="text-xl">
                  Cities we serve in {name}
                </h2>
                <ul className="mt-4 grid gap-2">
                  {county.cities.map((city) => (
                    <li key={city.slug}>
                      <Link href={`${path}/${city.slug}`} className="font-semibold underline decoration-sky decoration-4 underline-offset-4 hover:decoration-navy">
                        Gutter cleaning in {city.name}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-muted">Not listed? We work across all of {name}. Call to check your street.</p>
              </nav>
            ) : null}

            <nav aria-labelledby="county-services" className="rounded-card bg-off-white p-6">
              <h2 id="county-services" className="text-xl">
                Services in {name}
              </h2>
              <ul className="mt-4 grid gap-2">
                {enabledServices.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="underline underline-offset-4">
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="county-nearby" className="rounded-card bg-off-white p-6">
              <h2 id="county-nearby" className="text-xl">
                Nearby counties
              </h2>
              <ul className="mt-4 grid gap-2">
                {siblingCounties(county).map((c) => (
                  <li key={c.slug}>
                    <Link href={countyPath(c)} className="underline underline-offset-4">
                      {c.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/service-areas" className="underline underline-offset-4">
                    All service areas
                  </Link>
                </li>
              </ul>
            </nav>
          </aside>
        </div>
      </div>

      <CtaBand location={`county-${county.slug}-cta`} heading={`Rain-ready in ${name}?`} />
    </>
  );
}
