import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { HowItWorks } from "@/components/home/HowItWorks";
import { HandymanSection } from "@/components/home/HandymanSection";
import { ServiceFeature } from "@/components/home/ServiceFeature";
import { serviceContent } from "@/content/services";
import { enabledServices, handyman, type ServiceConfig } from "@config/services";
import { MainActions } from "@/components/ui/buttons";
import { howItWorks, pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

const copy = pages.services;

/** Services with a section of their own, and its heading. */
const featureHeadings: Record<string, string> = {
  "window-cleaning": "Window cleaning, inside and out",
  "driveway-and-concrete-cleaning": "Driveways and concrete",
  "yard-care-and-landscaping": "Yard care and landscaping",
};
const ownSection = (s: ServiceConfig) => s.slug in featureHeadings;

export const metadata = pageMetadata(copy);

export default function ServicesPage() {
  // Windows, driveways and concrete, and yard care each get a section of their own.
  const featured = enabledServices.filter(ownSection);
  const otherHome = enabledServices.filter((s) => s.group === "home" && !ownSection(s));
  const lighting = enabledServices.filter((s) => s.group === "lighting");
  const repairs = enabledServices.filter((s) => s.group === "repairs");
  // Alternate white and off-white down the page, whatever is shown.
  const tones = ["white", "off-white"] as const;
  let n = 0;
  const nextTone = () => tones[n++ % 2];
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} trail={[{ name: "Services", path: copy.path }]}>
        <MainActions location="services-intro" />
      </PageIntro>
      <Section id="list" heading="Which gutter service do you need?" tone="off-white">
        <ServicesGrid group="gutters" />
      </Section>
      {lighting.length > 0 ? (
        <Section id="lighting" heading="Holiday and permanent lighting" tone={nextTone()}>
          <ServicesGrid only={lighting.map((s) => s.slug)} />
        </Section>
      ) : null}
      {featured.map((s) => (
        <Section key={s.slug} id={s.slug} heading={featureHeadings[s.slug] ?? s.name} tone={nextTone()}>
          <ServiceFeature service={s} items={serviceContent[s.slug]?.includes ?? []} />
        </Section>
      ))}
      {otherHome.length > 0 ? (
        <Section id="home-services" heading="What else can we clean?" tone={nextTone()}>
          <ServicesGrid only={otherHome.map((s) => s.slug)} />
        </Section>
      ) : null}
      {repairs.length > 0 ? (
        <Section id="repairs" heading="Repairs, stump grinding and junk removal" tone={nextTone()}>
          <ServicesGrid only={repairs.map((s) => s.slug)} />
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
