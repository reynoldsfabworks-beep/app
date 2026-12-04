import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { HowItWorks } from "@/components/home/HowItWorks";
import { HandymanSection } from "@/components/home/HandymanSection";
import { ServiceFeature } from "@/components/home/ServiceFeature";
import { serviceContent } from "@/content/services";
import { enabledServices, handyman, type ServiceConfig } from "@config/services";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { howItWorks, pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

const copy = pages.services;

const featureHeadings: Partial<Record<ServiceConfig["group"], string>> = {
  concrete: "Driveways and concrete",
  yard: "Yard care and landscaping",
};

export const metadata = pageMetadata(copy);

export default function ServicesPage() {
  // Driveways and concrete, and yard care, each get a section of their own.
  const featured = enabledServices.filter((s) => s.group === "concrete" || s.group === "yard");
  // Alternate white and off-white down the page, whatever is shown.
  const tones = ["white", "off-white"] as const;
  let n = 0;
  const nextTone = () => tones[n++ % 2];
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} trail={[{ name: "Services", path: copy.path }]}>
        <CallButton location="services-intro" />
        <QuoteButton tone="dark" />
      </PageIntro>
      <Section id="list" heading="Which gutter service do you need?" tone="off-white">
        <ServicesGrid group="gutters" />
      </Section>
      {featured.map((s) => (
        <Section key={s.slug} id={s.slug} heading={featureHeadings[s.group] ?? s.name} tone={nextTone()}>
          <ServiceFeature service={s} items={serviceContent[s.slug]?.includes ?? []} />
        </Section>
      ))}
      {enabledServices.some((s) => s.group === "home") ? (
        <Section id="home-services" heading="What else can we clean?" tone={nextTone()}>
          <ServicesGrid group="home" />
        </Section>
      ) : null}
      {handyman.enabled ? (
        <Section id={handyman.slug} heading="Handyman work and other home care needs" tone={nextTone()}>
          <HandymanSection />
        </Section>
      ) : null}
      <Section id="how" heading="How does booking work?" tone={nextTone()}>
        <HowItWorks steps={howItWorks} />
      </Section>
      <CtaBand location="services-cta" />
    </>
  );
}
