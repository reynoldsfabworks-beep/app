import { FaqList } from "@/components/content/FaqList";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { JsonLd } from "@/components/seo/JsonLd";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { getFaqs } from "@/content/faq";
import { pages } from "@/content/pages";
import { faqSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const copy = pages.faq;

export const metadata = pageMetadata(copy);

export default function FaqPage() {
  const faqs = getFaqs();
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />
      <PageIntro heading={copy.heading} answer={copy.answer} trail={[{ name: "FAQ", path: copy.path }]}>
        <CallButton location="faq-intro" />
        <QuoteButton tone="dark" />
      </PageIntro>
      <section aria-label="Questions and answers" className="bg-off-white">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
          <FaqList items={faqs} headingLevel={2} />
        </div>
      </section>
      <CtaBand location="faq-cta" />
    </>
  );
}
