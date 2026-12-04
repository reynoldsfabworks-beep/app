import { business } from "@config/business";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { WhereWeWork } from "@/components/tools/AreaLinks";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { pages } from "@/content/pages";
import { formatList } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

const copy = pages.serviceAreas;

export const metadata = pageMetadata(copy);

export default function ServiceAreasPage() {
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} trail={[{ name: "Service areas", path: copy.path }]}>
        <CallButton location="areas-intro" />
        <QuoteButton tone="dark" />
      </PageIntro>
      <Section
        id="find"
        heading="Which counties and cities do we serve?"
        intro="Choose your county and city, or browse the full list. Each page covers local storm timing, trees and homes."
        tone="off-white"
      >
        <WhereWeWork headingLevel={3} />
      </Section>
      <Section id="not-listed" heading="Don't see your city?">
        <p className="max-w-2xl text-lg">
          The cities above are the ones we have written local pages for, not the only places we work.
          {business.travelRadius
            ? ` We work in cities within ${business.travelRadius}${
                business.alsoServes?.length ? `, including ${formatList(business.alsoServes)}` : ""
              }.`
            : ""}{" "}
          Not sure if you are in range? Give us a call and we will let you know.
        </p>
      </Section>
      <CtaBand location="areas-cta" />
    </>
  );
}
