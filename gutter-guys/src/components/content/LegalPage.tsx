import type { ReactNode } from "react";
import { Sections } from "@/components/content/Blocks";
import { PageIntro } from "@/components/layout/PageIntro";
import type { PageCopy } from "@/content/pages";
import type { LegalDoc } from "@/content/legal";

/** Shared layout for the privacy, terms, cookie and accessibility pages. */
export function LegalPage({ copy, doc, crumb, children }: { copy: PageCopy; doc: LegalDoc; crumb: string; children?: ReactNode }) {
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} trail={[{ name: crumb, path: copy.path }]} lastUpdated={doc.updated} />
      <div className="bg-white">
        <div className="prose-gg mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 [&>h2:first-child]:mt-0">
          <Sections sections={doc.sections} />
          {children}
        </div>
      </div>
    </>
  );
}
