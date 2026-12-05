import { prepayYear, secondPlan } from "@config/offers";
import { addDays, repeatDates } from "./booking";
import type { PlanRecord, Store } from "./store";

/**
 * Savings for homes on repeat plans: the second-plan saving (every plan at
 * a home with two or more plans costs less) and paying for a plan's first
 * year up front. The numbers are in config/offers.ts.
 */

/** The same home: the street address (letters and digits only) and ZIP code. */
export const homeKey = (a: { street: string; zip: string }) =>
  `${a.street.toLowerCase().replace(/[^a-z0-9]/g, "")}|${a.zip.trim().slice(0, 5)}`;

/** Dollars off one visit for the second-plan saving. */
export const secondPlanOff = (price: number) =>
  secondPlan ? Math.round((price * secondPlan.percent) / 100) : 0;

/** Visits of a plan in its first year, the first one included. */
export const visitsInYear = (everyWeeks: number) =>
  Math.max(1, Math.floor(52 / everyWeeks));

/** Paying for the first year up front: the visits, the price of each and the year's total. */
export function prepayFor(
  perVisit: number,
  everyWeeks: number,
): { visits: number; perVisit: number; total: number } | null {
  if (!prepayYear) return null;
  const each = perVisit - Math.round((perVisit * prepayYear.percent) / 100);
  const visits = visitsInYear(everyWeeks);
  return { visits, perVisit: each, total: each * visits };
}

/** Date of the last visit a year paid up front covers. */
export const prepaidUntil = (firstDate: string, visits: number, everyWeeks: number) =>
  addDays(firstDate, (visits - 1) * everyWeeks * 7);

/** True when this repeat visit was paid for up front. */
export const isPrepaid = (plan: PlanRecord, date: string) =>
  Boolean(plan.prepaid && date <= plan.prepaid.until);

/**
 * Other active plans at the same home. A member's visits are not plans
 * here: the membership price already covers them.
 */
export async function plansAtHome(
  store: Store,
  home: { street: string; zip: string },
  exceptId?: string,
): Promise<PlanRecord[]> {
  const key = homeKey(home);
  return (await store.listPlans()).filter(
    (p) => p.id !== exceptId && !p.member && homeKey(p.customer) === key,
  );
}

/**
 * A home just got another plan: plans there without the saving get it now.
 * Returns each plan changed, with its old price.
 */
export async function addSecondPlanSaving(
  store: Store,
  others: PlanRecord[],
): Promise<{ plan: PlanRecord; was: number }[]> {
  const changed: { plan: PlanRecord; was: number }[] = [];
  if (!secondPlan) return changed;
  for (const p of others) {
    if (p.fullPerVisit !== undefined) continue;
    const was = p.perVisit;
    p.fullPerVisit = was;
    p.perVisit = was - secondPlanOff(was);
    await store.putPlan(p);
    changed.push({ plan: p, was });
  }
  return changed;
}

/**
 * A plan stopped: if one plan is left at that home, it goes back to its
 * full price. Returns the plans changed.
 */
export async function removeSecondPlanSaving(
  store: Store,
  stopped: PlanRecord,
): Promise<PlanRecord[]> {
  const left = await plansAtHome(store, stopped.customer, stopped.id);
  if (left.length !== 1 || left[0].fullPerVisit === undefined) return [];
  const p = left[0];
  p.perVisit = p.fullPerVisit!;
  delete p.fullPerVisit;
  await store.putPlan(p);
  return [p];
}

/**
 * Visits paid up front that were not done by `today`, for a refund when a
 * prepaid plan stops. Nothing is owed before the first visit, since the
 * year is paid at that visit.
 */
export function unusedPrepaid(
  plan: PlanRecord,
  today: string,
): { visits: number; refund: number } | null {
  if (!plan.prepaid || plan.firstDate >= today) return null;
  const left = repeatDates(
    plan.firstDate,
    plan.everyWeeks,
    today,
    plan.prepaid.until,
  ).length;
  return left > 0
    ? { visits: left, refund: left * plan.prepaid.perVisit }
    : null;
}
