import type { ReactNode } from "react";
import Link from "next/link";
import { business } from "@config/business";
import { offers } from "@config/offers";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { CallButton, TextButton } from "@/components/ui/buttons";
import { pages } from "@/content/pages";
import { jobsOnline } from "@/lib/cta";
import { CASH_BACK_UNDER } from "@/lib/giftRules";
import { pageMetadata } from "@/lib/seo";

const copy = pages.giftCertificates;

export const metadata = pageMetadata(copy);

const textBody = `Hi ${business.name}, I would like a gift certificate. Amount: $ . It is for: `;

/**
 * Gift certificates: how to buy one (text or call, pay any way), how the
 * person who gets it uses it, and the rules California sets (no expiration
 * date, no fees, cash for a balance under $10).
 */
export default function GiftCertificatesPage() {
  const online = jobsOnline();
  const texts = business.phone.texts;
  const ask = texts ? "Text or call" : "Call";
  const has = (id: string) => offers.some((o) => o.id === id);
  const steps = [
    `${ask} ${business.phone.display} with the amount and who it is for.`,
    `Pay any way you like: ${business.paymentMethods.slice(0, 5).join(", ")} and more.`,
    "We text you a link to the gift certificate with its own code. Print it, or forward the link.",
    online
      ? "They book any job online and enter the code, or tell us the code when we come. We take it off the total after the job."
      : "They call to book any job and give us the code. We take it off the total after the job.",
  ];
  const ideas: { key: string; text: ReactNode }[] = [
    {
      key: "parents",
      text: "Parents or grandparents who should not be up on a ladder.",
    },
    ...(has("move-in-special")
      ? [
          {
            key: "new-owners",
            text: (
              <>
                New homeowners, as a closing or housewarming gift. Agents, see
                our{" "}
                <Link
                  href={pages.realEstate.path}
                  className="font-semibold underline"
                >
                  real estate page
                </Link>
                .
              </>
            ),
          },
        ]
      : []),
    ...(has("holiday-light-hanging")
      ? [
          {
            key: "lights",
            text: "A busy family who would like their holiday lights put up.",
          },
        ]
      : []),
    {
      key: "busy",
      text: "Anyone getting ready to sell, host the holidays or catch up after a storm.",
    },
  ];

  return (
    <>
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[{ name: "Gift certificates", path: copy.path }]}
      >
        {texts ? (
          <TextButton
            location="gift-intro"
            tone="dark"
            label="Text us for a gift certificate"
            body={textBody}
          />
        ) : null}
        <CallButton location="gift-intro" outline={texts ? "dark" : undefined} />
      </PageIntro>

      <Section id="how" heading="How it works" tone="white">
        <ol className="grid max-w-3xl gap-4 text-lg">
          {steps.map((s, i) => (
            <li key={s} className="flex gap-4">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-navy font-display text-white"
              >
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="rules" heading="Good to know" tone="off-white">
        <ul className="grid max-w-3xl list-disc gap-3 pl-6 text-lg">
          <li>It never expires, and there are no fees of any kind.</li>
          <li>
            It works for any job we do, and what is left stays on it for next
            time.
          </li>
          <li>
            If less than ${CASH_BACK_UNDER} is left, you can ask for it in cash.
          </li>
          <li>
            Lost the link? {ask} us with the name on it, and we will send it
            again.
          </li>
        </ul>
        <p className="mt-6 max-w-3xl">
          The full rules are in our{" "}
          <Link
            href={`${pages.terms.path}#gift-certificates`}
            className="font-semibold underline"
          >
            terms of use
          </Link>
          .
        </p>
      </Section>

      <Section id="ideas" heading="Who it makes a good gift for" tone="white">
        <ul className="grid max-w-3xl list-disc gap-3 pl-6 text-lg">
          {ideas.map((i) => (
            <li key={i.key}>{i.text}</li>
          ))}
        </ul>
      </Section>

      <CtaBand
        location="gift-cta"
        heading="Give someone a cleaner home"
        body={`${ask} ${business.phone.display} with the amount and who it is for. We text you the gift certificate once it is paid.`}
        service=""
        actions={
          <>
            {texts ? (
              <TextButton
                location="gift-cta"
                tone="dark"
                label="Text us for a gift certificate"
                body={textBody}
              />
            ) : null}
            <CallButton
              location="gift-cta"
              outline={texts ? "dark" : undefined}
            />
          </>
        }
      />
    </>
  );
}
