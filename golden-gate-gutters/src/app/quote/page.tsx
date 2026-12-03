import type { Metadata } from "next";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";
import { PageIntro } from "@/components/layout/PageIntro";
import { QuoteWizard } from "@/components/quote/QuoteWizard";
import { CallButton } from "@/components/ui/buttons";

export const metadata: Metadata = pageMetadata(pages.quote);

export default function QuotePage() {
  return (
    <>
      <PageIntro heading={pages.quote.heading} answer={pages.quote.answer} trail={[{ name: "Request a quote", path: "/quote" }]}>
        <CallButton location="quote-intro" />
      </PageIntro>
      <section aria-label="Quote request form" className="bg-cream-deep">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          <QuoteWizard source="quote-page" headingLevel={2} />
        </div>
      </section>
    </>
  );
}
