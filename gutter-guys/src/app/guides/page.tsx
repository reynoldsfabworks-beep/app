import Link from "next/link";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { RainReadyChecklist } from "@/components/tools/RainReadyChecklist";
import { ArrowIcon } from "@/components/ui/icons";
import { guides } from "@/content/guides";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

const copy = pages.guides;

export const metadata = pageMetadata(copy);

export default function GuidesPage() {
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} trail={[{ name: "Guides", path: copy.path }]} />
      <Section id="all" heading="What do you want to know?" tone="off-white">
        <ul className="grid gap-4 md:grid-cols-2">
          {guides.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/guides/${g.slug}`}
                className="group flex h-full flex-col rounded-card bg-white p-6 text-navy no-underline ring-1 ring-line hover:shadow-md"
              >
                <span className="font-display text-xl">{g.title}</span>
                <span className="mt-2 text-steel">{g.description}</span>
                <span className="mt-auto flex items-center gap-1 pt-4 font-semibold group-hover:underline">
                  Read the guide <ArrowIcon className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <section aria-label="Rain-ready checklist" className="bg-white">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
          <RainReadyChecklist />
        </div>
      </section>
      <CtaBand location="guides-cta" />
    </>
  );
}
