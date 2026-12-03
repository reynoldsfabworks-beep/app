import { business } from "@config/business";
import { BrandSign } from "@/components/brand/Logo";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { TrustStrip } from "@/components/home/TrustStrip";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { CheckIcon } from "@/components/ui/icons";
import { GoogleLinks } from "@/components/business/GoogleLinks";
import { brandLine, pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";
import { showPlaceholders } from "@/lib/site";

const copy = pages.about;

export const metadata = pageMetadata(copy);

const hasGoogleLinks = Boolean(
  business.profiles.googleBusinessProfile.trim() ||
  business.googleReviewUrl.trim(),
);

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
        <Section
          id="story"
          heading={
            business.founder
              ? `Who is behind ${business.name}?`
              : `Who is ${business.name}?`
          }
        >
          <div className="prose-gg max-w-3xl">
            {business.aboutStory.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {business.founder ? (
              <p className="font-semibold">
                {business.founder.name}, {business.founder.title}
              </p>
            ) : null}
          </div>
        </Section>
      ) : null}

      {business.commitments && business.commitments.length > 0 ? (
        <Section
          id="values"
          heading="What can you expect from us?"
          tone="off-white"
        >
          <ul className="grid gap-6 md:grid-cols-3">
            {business.commitments.map((v) => (
              <li
                key={v.title}
                className="rounded-card bg-white p-6 ring-1 ring-line"
              >
                <span className="grid size-10 place-items-center rounded-full bg-sky">
                  <CheckIcon className="size-5" />
                </span>
                <h3 className="mt-4 text-xl">{v.title}</h3>
                <p className="mt-2 text-steel">{v.body}</p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {hasGoogleLinks || showPlaceholders ? (
        <Section
          id="google"
          heading={`Where can you find ${business.name} online?`}
          tone="off-white"
        >
          <p className="max-w-3xl text-lg">
            You can find {business.name} on Google. If we have worked for you,
            an honest review there, good or bad, helps other homeowners decide
            and helps us improve.
          </p>
          <GoogleLinks className="mt-6" />
        </Section>
      ) : null}

      <Section id="name" heading={`Which ${business.name} is this?`}>
        <p className="max-w-3xl text-lg">
          This is {brandLine}: gutter cleaning and other home care needs, based
          in {business.baseCity}, {business.state}, and reachable at{" "}
          {business.phone.display}.
          {business.legalName
            ? ` Our registered business name is ${business.legalName}.`
            : ""}{" "}
          Other companies around the country use similar names; if you are in
          the {business.region}, you are in the right place.
        </p>
      </Section>

      <CtaBand location="about-cta" />
    </>
  );
}
