import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { HowItWorks } from "@/components/home/HowItWorks";
import { HandymanSection } from "@/components/home/HandymanSection";
import { enabledServices, handyman } from "@config/services";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { howItWorks, pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

const copy = pages.services;

export const metadata = pageMetadata(copy);

export default function ServicesPage() {
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} trail={[{ name: "Services", path: copy.path }]}>
        <CallButton location="services-intro" />
        <QuoteButton tone="dark" />
      </PageIntro>
      <Section id="list" heading="Which gutter service do you need?" tone="off-white">
        <ServicesGrid group="gutters" />
      </Section>
      {enabledServices.some((s) => s.group === "home") ? (
        <Section id="home-services" heading="What else can we clean?">
          <ServicesGrid group="home" />
        </Section>
      ) : null}
      {handyman.enabled ? (
        <Section id={handyman.slug} heading="Handyman work and other home care needs" tone="off-white">
          <HandymanSection />
        </Section>
      ) : null}
      <Section id="how" heading="How does booking work?" tone={handyman.enabled ? "white" : "off-white"}>
        <HowItWorks steps={howItWorks} />
      </Section>
      <CtaBand location="services-cta" />
    </>
  );
}
