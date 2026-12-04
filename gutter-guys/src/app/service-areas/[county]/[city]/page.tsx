import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { business } from "@config/business";
import { enabledServices } from "@config/services";
import { LocalCost } from "@/components/content/LocalCost";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { JsonLd } from "@/components/seo/JsonLd";
import { MainActions } from "@/components/ui/buttons";
import { cityContent } from "@/content/areas/cities";
import { placeKeywords } from "@/content/keywords";
import { allCities, cityPath, countyPath, getCity, nearbyCities } from "@/lib/areas";
import { cityNode, faqSchema, localServiceSchema } from "@/lib/schema";
import { jobsOnline } from "@/lib/cta";
import { pageMetadata, withPrice } from "@/lib/seo";
import { startingPriceFor } from "@/lib/startingPrice";

// The whole page depends on the city, so a shared App Shell would be empty.
export const instant = false;

export function generateStaticParams() {
  return allCities().map((c) => ({ county: c.county.slug, city: c.slug }));
}

function load(countySlug: string, citySlug: string) {
  const city = getCity(countySlug, citySlug);
  const content = city ? cityContent[city.slug] : undefined;
  return city && content ? { city, content } : null;
}

export async function generateMetadata({ params }: PageProps<"/service-areas/[county]/[city]">): Promise<Metadata> {
  const { county, city } = await params;
  const data = load(county, city);
  if (!data) return {};
  return pageMetadata({
    ...withPrice(
      {
        title: `Gutter Cleaning in ${data.city.name}, CA`,
        description: `${data.content.description} Call ${business.phone.display}.`,
      },
      startingPriceFor("gutter-cleaning"),
      jobsOnline(),
    ),
    path: cityPath(data.city),
    keywords: placeKeywords(data.city.name),
  });
}

export default async function CityPage({ params }: PageProps<"/service-areas/[county]/[city]">) {
  const { county: countySlug, city: citySlug } = await params;
  const data = load(countySlug, citySlug);
  if (!data) notFound();
  const { city, content } = data;
  const name = city.name;
  const path = cityPath(city);
  const neighbors = nearbyCities(city);

  const questions = {
    local: `What makes gutter cleaning in ${name} different?`,
    issues: `What gutter problems are common in ${name}?`,
    timing: `When should you clean gutters in ${name}?`,
    cost: `How much does gutter cleaning cost in ${name}?`,
  };

  return (
    <>
      <JsonLd
        data={localServiceSchema({
          name: `Gutter cleaning in ${name}, CA`,
          description: content.answer,
          path,
          area: cityNode(city),
        })}
      />
      <JsonLd
        data={faqSchema([
          { id: "timing", question: questions.timing, answer: [content.timing] },
          { id: "cost", question: questions.cost, answer: [content.costNote] },
        ])}
      />

      <PageIntro
        heading={`Gutter cleaning in ${name}, CA`}
        answer={content.answer}
        trail={[
          { name: "Service areas", path: "/service-areas" },
          { name: city.county.name, path: countyPath(city.county) },
          { name, path },
        ]}
      >
        <MainActions location={`city-${city.slug}`} service="gutter-cleaning" />
      </PageIntro>

      <div className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.7fr_1fr]">
          <article className="prose-gg max-w-3xl [&>h2:first-child]:mt-0">
            <h2>{questions.local}</h2>
            {content.local.map((para) => (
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
            <LocalCost note={content.costNote} location={`city-${city.slug}-cost`} />

            <p>
              For storm timing, local trees and home styles across the county, see{" "}
              <Link href={countyPath(city.county)}>gutter cleaning in {city.county.name}</Link>.
            </p>
          </article>

          <aside className="grid content-start gap-8" aria-label={`More about ${name}`}>
            <nav aria-labelledby="city-services" className="rounded-card bg-off-white p-6">
              <h2 id="city-services" className="text-xl">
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

            {neighbors.length > 0 ? (
              <nav aria-labelledby="city-nearby" className="rounded-card bg-off-white p-6">
                <h2 id="city-nearby" className="text-xl">
                  Nearby cities
                </h2>
                <ul className="mt-4 grid gap-2">
                  {neighbors.map((n) => (
                    <li key={n.slug}>
                      <Link href={cityPath(n)} className="font-semibold underline decoration-sky decoration-4 underline-offset-4 hover:decoration-navy">
                        Gutter cleaning in {n.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}

            <nav aria-labelledby="city-county" className="rounded-card bg-off-white p-6">
              <h2 id="city-county" className="text-xl">
                {city.county.name}
              </h2>
              <p className="mt-3">
                <Link href={countyPath(city.county)} className="underline underline-offset-4">
                  All of {city.county.name}
                </Link>
              </p>
              <p className="mt-2">
                <Link href="/service-areas" className="underline underline-offset-4">
                  All service areas
                </Link>
              </p>
            </nav>
          </aside>
        </div>
      </div>

      <CtaBand location={`city-${city.slug}-cta`} heading={`Rain-ready in ${name}?`} />
    </>
  );
}
