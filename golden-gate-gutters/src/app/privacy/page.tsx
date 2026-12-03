import type { Metadata } from "next";
import { pages } from "@/content/pages";
import { business } from "@/content/business";
import { privacyLastUpdated, privacySections } from "@/content/privacy";
import { pageMetadata } from "@/lib/seo";
import { PageIntro } from "@/components/layout/PageIntro";
import { CallLink } from "@/components/ui/CallLink";

export const metadata: Metadata = pageMetadata(pages.privacy);

export default function PrivacyPage() {
  return (
    <>
      <PageIntro
        heading={pages.privacy.heading}
        answer={pages.privacy.answer}
        trail={[{ name: "Privacy policy", path: "/privacy" }]}
        lastUpdated={privacyLastUpdated}
      />
      <div className="bg-white">
        <div className="prose-gg mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
          {privacySections.map((s) => (
            <section key={s.heading} className="mt-12 first:mt-0">
              <h2 className="text-3xl text-navy">{s.heading}</h2>
              {s.paragraphs?.map((p) => (
                <p key={p} className="mt-4">
                  {p}
                </p>
              ))}
              {s.list ? (
                <ul>
                  {s.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
          <section className="mt-12">
            <h2 className="text-3xl text-navy">How can you contact us?</h2>
            <p className="mt-4">
              Call {business.name} at{" "}
              <CallLink location="privacy">{business.phone.display}</CallLink>
              {business.email ? (
                <>
                  {" "}or email <a href={`mailto:${business.email}`}>{business.email}</a>
                </>
              ) : null}
              .
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
