import Link from "next/link";
import { notFound } from "next/navigation";
import { business } from "@config/business";
import { membership } from "@config/offers";
import { BlockView } from "@/components/content/Blocks";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageIntro } from "@/components/layout/PageIntro";
import { Section } from "@/components/layout/Section";
import { CallButton } from "@/components/ui/buttons";
import { pages } from "@/content/pages";
import { table } from "@/content/types";
import { dollars } from "@/lib/jobPrice";
import {
  membershipOpen,
  membershipPlanYear,
  membershipRows,
  membershipRules,
  membershipShown,
  membershipWho,
} from "@/lib/membership";
import { pageMetadata } from "@/lib/seo";

const copy = pages.membership;

// Search engines only see it once people can join.
export const metadata = pageMetadata({ ...copy, noindex: !membershipOpen() });

const buttonClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-navy px-5 py-3 text-base font-semibold text-white no-underline transition-colors hover:bg-navy/90";

/**
 * The home care membership: what it covers, what those visits cost on
 * repeat plans, its rules, and the Join and Cancel links (the card
 * processor's pages). Everything comes from config/offers.ts.
 */
export default function MembershipPage() {
  if (!membership || !membershipShown()) notFound();
  const open = membershipOpen();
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
        <div className="flex flex-wrap gap-3">
          {open ? (
            <a href="#join" className={buttonClass}>
              Join for {monthly} a month
            </a>
          ) : null}
          <CallButton location="membership-intro" />
        </div>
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
          {open ? (
            <div className="mt-8 rounded-card border border-line bg-white p-6">
              <p className="text-lg font-semibold">
                {monthly} a month, charged to your card each month until you
                cancel. Cancel online at any time.
              </p>
              <p className="mt-4 flex flex-wrap items-center gap-4">
                <a
                  href={membership.signUpUrl}
                  className={buttonClass}
                  rel="noopener"
                >
                  Join for {monthly} a month
                </a>
                <a
                  href={membership.manageUrl}
                  className="font-semibold underline"
                  rel="noopener"
                >
                  Already a member? Cancel or change your card
                </a>
              </p>
            </div>
          ) : (
            <p className="mt-8 rounded-card border border-line bg-white p-6">
              This page shows only in previews for now. It goes live, with its
              Join and Cancel buttons, once the card processor&apos;s sign-up
              and cancel links are added to config/offers.ts.
            </p>
          )}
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
        heading="Questions before you join?"
        body={`${business.phone.texts ? "Call or text" : "Call"} ${business.phone.display}. We are happy to walk through what your home needs.`}
        service=""
      />
    </>
  );
}
