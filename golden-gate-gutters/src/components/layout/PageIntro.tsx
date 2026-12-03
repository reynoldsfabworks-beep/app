import type { ReactNode } from "react";
import { entitySentence, formatDate } from "@/lib/site";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import type { Crumb } from "@/lib/schema";

type PageIntroProps = {
  heading: string;
  /** 40-60 word direct answer. */
  answer: string;
  trail: Crumb[];
  lastUpdated?: string;
  eyebrow?: string;
  children?: ReactNode;
};

/**
 * Standard top of every inner page: breadcrumbs, the single H1, the plain
 * entity sentence (who / what / where / phone), then the direct answer.
 */
export function PageIntro({ heading, answer, trail, lastUpdated, eyebrow, children }: PageIntroProps) {
  return (
    <div className="border-b border-line bg-cream">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-8">
        <Breadcrumbs trail={trail} />
        <div className="mt-8 max-w-3xl sm:mt-12">
          {eyebrow ? <p className="mb-3 text-sm uppercase tracking-[0.18em] text-muted">{eyebrow}</p> : null}
          <h1 className="text-[2.6rem] text-navy sm:text-6xl">{heading}</h1>
          <p className="mt-5 text-base text-muted">{entitySentence()}</p>
          <p className="mt-4 text-lg leading-relaxed text-navy sm:text-xl">{answer}</p>
          {lastUpdated ? (
            <p className="mt-5 text-sm text-muted">
              Last updated <time dateTime={lastUpdated}>{formatDate(lastUpdated)}</time>
            </p>
          ) : null}
          {children ? <div className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
        </div>
      </div>
    </div>
  );
}
