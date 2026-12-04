import Link from "next/link";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { RainReadyChecklist } from "@/components/tools/RainReadyChecklist";
import { ArrowIcon } from "@/components/ui/icons";
import { getService } from "@config/services";
import { guides, type Guide } from "@/content/guides";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

const copy = pages.guides;

export const metadata = pageMetadata(copy);

/** Guides grouped by the first service each one links to. */
const topics: { heading: string; match: (service: string) => boolean }[] = [
  { heading: "Gutters and downspouts", match: (s) => getService(s)?.group === "gutters" },
  { heading: "Windows", match: (s) => s === "window-cleaning" },
  { heading: "Solar panels", match: (s) => s === "solar-panel-cleaning" },
  {
    heading: "Washing, driveways and trash cans",
    match: (s) => s === "soft-washing" || s === "driveway-and-concrete-cleaning",
  },
  { heading: "Dryer vents", match: (s) => s === "dryer-vent-cleaning" },
];

function groupGuides(): { heading: string; list: Guide[] }[] {
  const topicOf = (g: Guide) => topics.find((t) => t.match(g.services[0] ?? ""))?.heading ?? "More guides";
  const headings = [...topics.map((t) => t.heading), "More guides"];
  return headings
    .map((heading) => ({ heading, list: guides.filter((g) => topicOf(g) === heading) }))
    .filter((t) => t.list.length > 0);
}

export default function GuidesPage() {
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} trail={[{ name: "Guides", path: copy.path }]} />
      <Section id="all" heading="What do you want to know?" tone="off-white">
        {groupGuides().map((t) => (
          <div key={t.heading} className="mt-10 first:mt-0">
            <h3 className="font-display text-2xl text-navy">{t.heading}</h3>
            <ul className="mt-4 grid gap-4 md:grid-cols-2">
              {t.list.map((g) => (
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
          </div>
        ))}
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
