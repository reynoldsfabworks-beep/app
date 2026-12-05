import { business } from "@config/business";
import {
  homeZones,
  membership,
  offers,
  plansEverywhereAtLeastWeeks,
  type MembershipVisit,
} from "@config/offers";
import { addDays, addMonths, repeatDates } from "./booking";
import { pricesVisible } from "./format";
import { dollars, quoteJob } from "./jobPrice";
import type { MemberRecord, MemberVisit } from "./store";
import { zipZone, zoneMiles } from "./zipZones";

/**
 * The home care membership (config/offers.ts): what its visits are worth on
 * repeat plans, whether it is offered, and its rules, shared by its page
 * and the terms of use. Members join by calling or texting and pay each
 * month in cash or another way they agree on: nothing is charged
 * automatically.
 */

/** Offered whenever it is set in config and prices are shown. */
export const membershipShown = (): boolean =>
  Boolean(membership && membership.sizes.length > 0) && pricesVisible();

/** Home sizes and their monthly prices, smallest first. */
export const membershipSizes = (): { maxSqft: number; monthly: number }[] =>
  [...(membership?.sizes ?? [])].sort((a, b) => a.maxSqft - b.maxSqft);

/** The monthly price for a home this size, or null when it is too big. */
export const membershipMonthlyFor = (sqft: number): number | null =>
  membershipSizes().find((s) => sqft <= s.maxSqft)?.monthly ?? null;

/** The lowest monthly price, for "from $109 a month". */
export const membershipFrom = (): number => membershipSizes()[0]?.monthly ?? 0;

/** The largest home the membership covers, in square feet. */
export const membershipMaxSqft = (): number =>
  membershipSizes().at(-1)?.maxSqft ?? 0;

const sqftText = (n: number) => n.toLocaleString("en-US");

/**
 * "$109 a month for homes up to 2,000 square feet, and $125 a month for
 * homes up to 3,000 square feet"
 */
export function membershipPrices(): string {
  const parts = membershipSizes().map(
    (s) =>
      `${dollars(s.monthly)} a month for homes up to ${sqftText(s.maxSqft)} square feet`,
  );
  return parts.length < 2
    ? (parts[0] ?? "")
    : `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}

export type MembershipRow = MembershipVisit & {
  /** Visits a year. */
  perYear: number;
  /** The plan price of one visit. */
  perVisit: number;
  /** perVisit times perYear. */
  year: number;
  everyWeeks: number;
  /** Work minutes at the home each visit. */
  minutes: number;
};

/**
 * Each kind of visit with its plan price, for a home (by default the
 * largest the first price covers, one story). Throws if config names an
 * offer or plan that does not exist, so a typo fails the tests instead of
 * the page.
 */
export function membershipRows(
  sqft = membershipSizes()[0]?.maxSqft ?? 2000,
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
    return {
      ...v,
      perYear,
      perVisit: r.quote.total,
      year: r.quote.total * perYear,
      everyWeeks: plan.everyWeeks,
      minutes: r.quote.minutes,
    };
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

/** "gutters, windows inside and out, dryer vent and trash cans" */
export function membershipCovers(): string {
  const parts = membership?.visits.map((v) => v.short) ?? [];
  return parts.length < 2
    ? (parts[0] ?? "")
    : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/**
 * Why a home can't join at the monthly price, or null when it can: too
 * big, too tall, or too far for visits every few weeks.
 */
export function membershipMisfit(home: {
  sqft: number;
  stories: number;
  zip: string;
}): string | null {
  if (!membership || membershipSizes().length === 0)
    return "The membership is turned off.";
  if (home.sqft > membershipMaxSqft())
    return `Homes over ${sqftText(membershipMaxSqft())} square feet don't fit a membership price. Offer repeat plans instead.`;
  if (home.stories > membership.maxStories)
    return `Homes over ${membership.maxStories} stories don't fit a membership price. Offer repeat plans instead.`;
  if (nearOnly()) {
    const zone = zipZone(home.zip);
    if (zone === null || !homeZones.includes(zone))
      return `That ZIP code is not within about ${zoneMiles[Math.max(...homeZones) - 1]} miles of ${business.baseCity}, so the membership can't cover it.`;
  }
  return null;
}

/** Who can join, in plain words. */
export function membershipWho(): string {
  if (!membership) return "";
  const stories =
    membership.maxStories === 1 ? "one story" : `up to ${membership.maxStories} stories`;
  const where = nearOnly()
    ? ` within about ${zoneMiles[Math.max(...homeZones) - 1]} miles of ${business.baseCity}`
    : "";
  return `Homes up to ${sqftText(membershipMaxSqft())} square feet and ${stories}${where}.`;
}

/**
 * The membership's rules: on its page, and in the terms of use. They are
 * shown before anyone joins; a lawyer should read them once.
 */
export function membershipRules(): string[] {
  if (!membership) return [];
  const reach = business.phone.texts ? "Call or text" : "Call";
  return [
    `The membership costs ${membershipPrices()}. You pay us once a month, in cash or another way we agree on. Nothing is charged to a card automatically.`,
    "You pay the first month at your first visit, then once a month after that. If a payment is missed, visits pause until it is paid.",
    membershipWho(),
    `${reach} us to join. We set the dates of your visits with you. If a visit has to move, we set a new date with you.`,
    `You can stop at any time: ${reach.toLowerCase()} us before your next monthly payment, and no more payments are owed.`,
    "If you stop in your first 12 months, we add up what the visits you already got cost on our repeat plans. If that is more than you paid, you pay the difference. If not, nothing more is owed.",
    "If the price changes, we tell you at least 30 days before, and you can stop before it does.",
    "Work beyond what the membership covers, such as more windows or cans, is priced the usual way, and we tell you the price before we do it.",
  ];
}

/* ------------------------------------------------------------------ */
/* Members on the owner page: payments and the early-cancel rule       */
/* ------------------------------------------------------------------ */

type Billing = Pick<MemberRecord, "startDate" | "payments">;

/** The k-th payment's due date: the start day, then the same day each month. */
export const dueDate = (startDate: string, k: number) =>
  addMonths(startDate, k);

/** Due dates from the start through `until`, inclusive. */
export function dueDates(startDate: string, until: string): string[] {
  const out: string[] = [];
  for (let k = 0; k < 1200; k++) {
    const d = dueDate(startDate, k);
    if (d > until) break;
    out.push(d);
  }
  return out;
}

const isPaid = (m: Billing, due: string) =>
  m.payments.some((p) => p.due === due);

/** Payments due by `today` that were not paid yet, oldest first. */
export const unpaidDues = (m: Billing, today: string): string[] =>
  dueDates(m.startDate, today).filter((d) => !isPaid(m, d));

/** The payment to record next: the oldest unpaid one, or the next one ahead. */
export function nextDue(m: Billing): string {
  for (let k = 0; k < 1200; k++) {
    const d = dueDate(m.startDate, k);
    if (!isPaid(m, d)) return d;
  }
  return dueDate(m.startDate, 1200);
}

/**
 * The last day covered by payments made in a row from the start, or null
 * when the first month is not paid yet.
 */
export function paidThrough(m: Billing): string | null {
  let k = 0;
  while (k < 1200 && isPaid(m, dueDate(m.startDate, k))) k += 1;
  return k === 0 ? null : addDays(dueDate(m.startDate, k), -1);
}

/** Days of one kind of member visit from `from` to `to`, the first visit included. */
export function memberVisitDates(
  v: Pick<MemberVisit, "firstDate" | "everyWeeks">,
  from: string,
  to: string,
): string[] {
  const first =
    v.firstDate >= from && v.firstDate <= to ? [v.firstDate] : [];
  return [...first, ...repeatDates(v.firstDate, v.everyWeeks, from, to)];
}

export type EarlyCancel = {
  /** Still in the first 12 months, when the rule applies. */
  firstYear: boolean;
  /** Each kind of visit on the calendar so far, and its plan price. */
  lines: { label: string; count: number; each: number; total: number }[];
  /** What those visits cost on repeat plans. */
  worth: number;
  /** Everything the member paid. */
  paid: number;
  /** What they owe if they stop today: worth minus paid, never below 0. */
  owed: number;
};

/**
 * The early-cancel rule if a member stops on `today`: in the first 12
 * months, add up what the visits on the calendar so far (today included)
 * cost on repeat plans; anything above what they paid is owed. The owner
 * checks the visits really happened before asking for it.
 */
export function earlyCancel(
  m: Pick<MemberRecord, "startDate" | "payments" | "visits">,
  today: string,
): EarlyCancel {
  const firstYear = today < addMonths(m.startDate, 12);
  const lines = m.visits.map((v) => {
    const count = memberVisitDates(v, v.firstDate, today).length;
    return { label: v.label, count, each: v.value, total: count * v.value };
  });
  const worth = lines.reduce((s, l) => s + l.total, 0);
  const paid = Math.round(m.payments.reduce((s, p) => s + p.amount, 0) * 100) / 100;
  return {
    firstYear,
    lines,
    worth,
    paid,
    owed: firstYear ? Math.max(0, Math.round((worth - paid) * 100) / 100) : 0,
  };
}
