import { business } from "@config/business";
import {
  homeZones,
  membership,
  offers,
  plansEverywhereAtLeastWeeks,
  type MembershipVisit,
} from "@config/offers";
import { pricesVisible } from "./format";
import { dollars, quoteJob } from "./jobPrice";
import { showPlaceholders } from "./site";
import { zoneMiles } from "./zipZones";

/**
 * The home care membership (config/offers.ts): what its visits are worth on
 * repeat plans, whether it is open, and its rules, shared by its page and
 * the terms of use.
 */

/** Open once both the sign-up link and the cancel link are filled in. */
export const membershipOpen = (): boolean =>
  Boolean(membership?.signUpUrl && membership.manageUrl);

/** On the live site only when open; previews show it so it can be checked. */
export const membershipShown = (): boolean =>
  Boolean(membership) &&
  pricesVisible() &&
  (membershipOpen() || showPlaceholders);

export type MembershipRow = MembershipVisit & {
  /** Visits a year. */
  perYear: number;
  /** The plan price of one visit. */
  perVisit: number;
  /** perVisit times perYear. */
  year: number;
};

/**
 * Each kind of visit with its plan price, for an example home (the largest
 * the price covers, one story). Throws if config names an offer or plan
 * that does not exist, so a typo fails the tests instead of the page.
 */
export function membershipRows(
  sqft = membership?.maxSqft ?? 2000,
  stories = 1,
): MembershipRow[] {
  if (!membership) return [];
  return membership.visits.map((v) => {
    const offer = offers.find((o) => o.id === v.offer);
    const plan = offer?.plans?.find((p) => p.id === v.plan);
    if (!offer || !plan)
      throw new Error(`Membership visit ${v.offer} / ${v.plan} is not an offer plan.`);
    const r = quoteJob({
      offer: v.offer,
      plan: v.plan,
      ...(offer.measure.kind === "home" ? { sqft, stories } : {}),
      ...(v.qty !== undefined ? { qty: v.qty } : {}),
    });
    if (!r.ok) throw new Error(`Membership visit ${v.offer} has no price: ${r.error}`);
    const perYear = Math.round(52 / plan.everyWeeks);
    return { ...v, perYear, perVisit: r.quote.total, year: r.quote.total * perYear };
  });
}

/** The same visits a year on repeat plans, in dollars. */
export const membershipPlanYear = (rows = membershipRows()) =>
  rows.reduce((sum, r) => sum + r.year, 0);

/** True when some visits come often enough that only nearby homes can join. */
const nearOnly = () =>
  Boolean(
    membership?.visits.some((v) => {
      const plan = offers
        .find((o) => o.id === v.offer)
        ?.plans?.find((p) => p.id === v.plan);
      return plan && plan.everyWeeks < plansEverywhereAtLeastWeeks;
    }),
  );

/** Who can join, in plain words. */
export function membershipWho(): string {
  if (!membership) return "";
  const stories =
    membership.maxStories === 1 ? "one story" : `up to ${membership.maxStories} stories`;
  const where = nearOnly()
    ? ` within about ${zoneMiles[Math.max(...homeZones) - 1]} miles of ${business.baseCity}`
    : "";
  return `Homes up to ${membership.maxSqft.toLocaleString("en-US")} square feet and ${stories}${where}.`;
}

/**
 * The membership's rules: on its page next to the Join button, and in the
 * terms of use. California's automatic renewal law asks for these to be
 * clear before someone signs up; a lawyer should check them.
 */
export function membershipRules(): string[] {
  if (!membership) return [];
  const m = dollars(membership.monthly);
  const reach = business.phone.texts ? "call or text" : "call";
  return [
    `The membership costs ${m} a month. Your card is charged ${m} when you join and again each month until you cancel.`,
    membershipWho(),
    "After you join, we contact you to set the dates of your visits. If a visit has to move, we set a new date with you.",
    `You can cancel online at any time with the link in your welcome email or on our membership page, or ${reach} us. Once you cancel, no more charges are made.`,
    "If you cancel in your first 12 months, we add up what the visits you already got cost on our repeat plans. If that is more than you paid, you pay the difference. If not, nothing more is owed.",
    "If the price changes, we tell you at least 30 days before, and you can cancel before it does. Once a year we remind you what you pay and how to cancel.",
    "Work beyond what the membership covers, such as more windows or cans, is priced the usual way, and we tell you the price before we do it.",
  ];
}
