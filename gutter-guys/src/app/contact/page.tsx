import Link from "next/link";
import { business } from "@config/business";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { CallLink } from "@/components/ui/CallLink";
import { GoogleLinks } from "@/components/business/GoogleLinks";
import { LicenseNotice } from "@/components/business/LicenseNotice";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { ClockIcon, MapIcon, PhoneIcon } from "@/components/ui/icons";
import { brandLine, pages } from "@/content/pages";
import { legalNameLine } from "@/lib/format";
import { formatHours } from "@/lib/hours";
import { pageMetadata } from "@/lib/seo";

const copy = pages.contact;

export const metadata = pageMetadata(copy);

export default function ContactPage() {
  return (
    <>
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[{ name: "Contact", path: copy.path }]}
      >
        <CallButton location="contact-intro" />
        <QuoteButton tone="dark" />
      </PageIntro>

      <Section id="details" heading="How can you reach us?">
        <div className="grid gap-6 md:grid-cols-2">
          <address className="grid gap-5 rounded-card bg-off-white p-6 not-italic">
            <p className="font-display text-xl">{brandLine}</p>
            {business.legalName ? (
              <p>
                <span className="block font-semibold">Business name</span>
                {legalNameLine()}
              </p>
            ) : null}
            <p className="flex items-start gap-3">
              <PhoneIcon className="mt-1 size-5 shrink-0" />
              <span>
                <span className="block font-semibold">
                  {business.phone.texts ? "Call or text" : "Phone"}
                </span>
                <CallLink
                  location="contact-details"
                  className="font-display text-2xl text-navy underline decoration-sky decoration-4 underline-offset-4"
                >
                  {business.phone.display}
                </CallLink>
                {business.phone.texts ? (
                  <a
                    href={`sms:${business.phone.e164}`}
                    className="mt-1 block font-semibold underline"
                  >
                    Send a text
                  </a>
                ) : null}
              </span>
            </p>
            {business.email ? (
              <p>
                <span className="block font-semibold">Email</span>
                <a
                  href={`mailto:${business.email}`}
                  className="text-lg underline"
                >
                  {business.email}
                </a>
              </p>
            ) : null}
            {business.hours?.length ? (
              <p className="flex items-start gap-3">
                <ClockIcon className="mt-1 size-5 shrink-0" />
                <span>
                  <span className="block font-semibold">Hours</span>
                  {formatHours(business.hours)}
                </span>
              </p>
            ) : null}
            <p className="flex items-start gap-3">
              <MapIcon className="mt-1 size-5 shrink-0" />
              <span>
                <span className="block font-semibold">Service area</span>
                Based in {business.baseCity}, {business.state}. We come to you
                across the {business.region} and{" "}
                <Link href="/service-areas" className="underline">
                  nearby counties
                </Link>
                {business.travelRadius
                  ? `, in cities within ${business.travelRadius}`
                  : ""}
                . There is no office or shop to visit.
              </span>
            </p>
            <LicenseNotice />
            <GoogleLinks />
          </address>
          <div className="rounded-card bg-navy p-6 text-white surface-dark">
            <h3 className="text-2xl">Prefer to write?</h3>
            <p className="mt-3 text-steel-light">
              Send the quote form with your city, the job you need done and a
              few photos if you have them
              {business.email ? <>, or email {business.email}</> : null}. We
              will reply with a price.
            </p>
            <div className="mt-6">
              <QuoteButton tone="dark">Open the quote form</QuoteButton>
            </div>
          </div>
        </div>
      </Section>

      <CtaBand location="contact-cta" />
    </>
  );
}
