import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pages } from "@/content/pages";
import { publishedGuides } from "@/content/guides";
import { pageMetadata } from "@/lib/seo";
import { PageIntro } from "@/components/layout/PageIntro";
import { GuideCards } from "@/components/guides/GuideCards";
import { CtaBand } from "@/components/layout/CtaBand";

export const metadata: Metadata = pageMetadata(pages.guides);

export default function GuidesPage() {
  const guides = publishedGuides();
  // No published guides (all still drafts in production): hide the page.
  if (guides.length === 0) notFound();

  return (
    <>
      <PageIntro heading={pages.guides.heading} answer={pages.guides.answer} trail={[{ name: "Guides", path: "/guides" }]} />
      <section aria-label="All guides" className="bg-cream-deep">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <GuideCards guides={guides} headingLevel={2} />
        </div>
      </section>
      <CtaBand location="guides-cta" />
    </>
  );
}
