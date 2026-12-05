import Link from "next/link";
import { notFound } from "next/navigation";
import { business } from "@config/business";
import { membership } from "@config/offers";
import { BlockView } from "@/components/content/Blocks";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { CallButton, TextButton } from "@/components/ui/buttons";
import { pages } from "@/content/pages";
import { table } from "@/content/types";
import { dollars } from "@/lib/jobPrice";
import {
  membershipPlanYear,
  membershipRows,
  membershipRules,
  membershipShown,
  membershipWho,
} from "@/lib/membership";
import { pageMetadata } from "@/lib/seo";

const copy = pages.membership;

export const metadata = pageMetadata(copy);

const joinText = `Hi ${business.name}, I would like to join the home care membership. My address is: `;

/** Call and text buttons to join, for a dark or light background. */
function JoinButtons({
  location,
  tone,
}: {
  location: string;
  tone: "light" | "dark";
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <CallButton location={location} label="Call to join" />
      <TextButton
        location={location}
        tone={tone}
        label="Text us to join"
        body={joinText}
      />
    </div>
  );
}

/**
 * The home care membership: what it covers, what those visits cost on
 * repeat plans, and its rules. People join by calling or texting, and pay
 * once a month in cash or another way they agree on; nothing is charged
 * automatically. Everything comes from config/offers.ts.
 */
export default function MembershipPage() {
  if (!membership || !membershipShown()) notFound();
  const rows = membershipRows();
  const planYear = membershipPlanYear(rows);
  const memberYear = membership.monthly * 12;
  const monthly = dollars(membership.monthly);

  const covers = table(
    `What a ${membership.maxSqft.toLocaleString("en-US")} square foot, one-story home gets each year`,
    ["Visit", "Visits a year", "Plan price a visit", "On plans, a year"],
    [
      ...rows.map((r) => [
        r.label,
        String(r.perYear),
        dollars(r.perVisit),
        dollars(r.year),
      ]),
      ["All of it on repeat plans", "", "", dollars(planYear)],
      ["With the membership", "", "", `${dollars(memberYear)} (${monthly} a month)`],
    ],
  );

  return (
    <>
      <PageIntro
        heading={copy.heading}
        answer={copy.answer}
        trail={[{ name: "Home care membership", path: copy.path }]}
      >
        <JoinButtons location="membership-intro" tone="dark" />
      </PageIntro>

      <Section
        id="covers"
        heading="What the membership covers"
        intro={membershipWho()}
        tone="white"
      >
        <div className="max-w-4xl">
          <BlockView block={covers} />
          {planYear > memberYear ? (
            <p className="mt-4 max-w-3xl">
              For this home, that is {dollars(planYear - memberYear)} a year
              less than the same visits on our repeat plans. A smaller home
              pays less on plans, so the membership saves it less. If your
              home is much smaller, compare with our{" "}
              <Link href={pages.plans.path} className="font-semibold underline">
                repeat plans
              </Link>
              .
            </p>
          ) : null}
        </div>
      </Section>

      <Section
        id="join"
        heading="How the membership works"
        intro="Please read these before you join. They are also in our terms of use."
        tone="off-white"
      >
        <div className="max-w-3xl">
          <ul className="list-disc space-y-2 pl-6 text-lg">
            {membershipRules().map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <p className="mt-6">
            The full rules are in our{" "}
            <Link
              href={`${pages.terms.path}#membership`}
              className="font-semibold underline"
            >
              terms of use
            </Link>
            .
          </p>
        </div>
      </Section>

      <CtaBand
        location="membership-cta"
        heading="Ready to join?"
        body={`${business.phone.texts ? "Call or text" : "Call"} ${business.phone.display} with your address. We check that your home fits and set your first visits. You pay ${monthly} at the first one.`}
        service=""
        actions={<JoinButtons location="membership-cta" tone="dark" />}
      />
    </>
  );
}
