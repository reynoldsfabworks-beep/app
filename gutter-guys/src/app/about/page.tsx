import { business } from "@config/business";
import { BrandSign } from "@/components/brand/Logo";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { TrustStrip } from "@/components/home/TrustStrip";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { CheckIcon } from "@/components/ui/icons";
import { brandLine, pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

const copy = pages.about;

export const metadata = pageMetadata(copy);

const values = [
  { title: "On time", body: "We show up when we say we will. Your time matters as much as ours." },
  { title: "Clean", body: "We leave your yard, walkways and driveway the way we found them." },
  { title: "Straight talk", body: "Plain answers and a clear price before any work starts." },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[{ name: "About", path: copy.path }]}
        eyebrow={brandLine}
        aside={<BrandSign location="about-sign" className="w-full" />}
      >
        <CallButton location="about-intro" />
        <QuoteButton tone="dark" />
      </PageIntro>
      <TrustStrip />

      {business.aboutStory && business.aboutStory.length > 0 ? (
        <Section id="story" heading={`Who is ${business.name}?`}>
          <div className="prose-gg max-w-3xl">
            {business.aboutStory.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Section>
      ) : null}

      <Section id="values" heading="What can you expect from us?" tone="off-white">
        <ul className="grid gap-6 md:grid-cols-3">
          {values.map((v) => (
            <li key={v.title} className="rounded-card bg-white p-6 ring-1 ring-line">
              <span className="grid size-10 place-items-center rounded-full bg-sky">
                <CheckIcon className="size-5" />
              </span>
              <h3 className="mt-4 text-xl">{v.title}</h3>
              <p className="mt-2 text-steel">{v.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="name" heading={`Which ${business.name} is this?`}>
        <p className="max-w-3xl text-lg">
          This is {brandLine}: a gutter cleaning and gutter care company based in {business.baseCity},{" "}
          {business.state}, reachable at {business.phone.display}.
          {business.legalName ? ` Our registered business name is ${business.legalName}.` : ""} Other companies around the
          country use similar names; if you are in the {business.region}, you are in the right place.
        </p>
      </Section>

      <CtaBand location="about-cta" />
    </>
  );
}
