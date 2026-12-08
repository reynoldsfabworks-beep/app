import { createHmac, timingSafeEqual } from "node:crypto";
import { business } from "@config/business";
import {
  jobsDoneBy,
  neighborDiscount,
  referral,
  secondPlan,
} from "@config/offers";
import {
  addMonths,
  findSlot,
  candidateSlots,
  formatDay,
  formatMonth,
  openSlots,
  jobHeldMinutes,
  localParts,
  type JobLength,
} from "./booking";
import type { JobData } from "./bookingSchema";
import {
  dollars,
  formatMinutes,
  getOffer,
  inSeason,
  quoteJob,
  type JobQuote,
} from "./jobPrice";
import type {
  JobDetails,
  PlanRecord,
  ReminderRecord,
  VisitRecord,
} from "./store";
import { normalizeGiftCode } from "./giftRules";
import {
  addSecondPlanSaving,
  plansAtHome,
  prepaidUntil,
  prepayFor,
  secondPlanOff,
  unusedPrepaid,
} from "./homePlans";
import { absoluteUrl } from "./site";
import { applyReferrals, saveReferrals, type ReferralUse } from "./referrals";
import { bestPromo, promoDeals, promoSavingLabel } from "./promoDiscount";
import { livePromos, promoToday } from "./promos";
import {
  addressOf,
  dayBusy,
  dayExpiry,
  lockDay,
  planIdFor,
  settings,
  toPublic,
  visitExpiry,
  visitIcs,
  visitToken,
  type Deps,
  type PublicSlot,
} from "./visits";

/**
 * Jobs booked online at the price shown, with no quote visit. The server
 * prices the job again from config/offers.ts, so the price cannot be
 * changed in the browser.
 */

/* ------------------------------------------------------------------ */
/* Neighbor links                                                      */
/* ------------------------------------------------------------------ */

const signNeighbor = (secret: string, id: string) =>
  createHmac("sha256", secret)
    .update(`neighbor:${id}`)
    .digest("base64url")
    .slice(0, 16);

/** A share link token for the neighbor deal. It cannot cancel or view anything. */
export const neighborToken = (secret: string, id: string) =>
  `${id}.${signNeighbor(secret, id)}`;

const NEIGHBOR = /^(v_[0-9a-f]{20})\.([A-Za-z0-9_-]{16})$/;

export function readNeighborToken(
  secret: string,
  token: string,
): string | null {
  const m = NEIGHBOR.exec(token.trim());
  if (!m) return null;
  const want = Buffer.from(signNeighbor(secret, m[1]));
  const got = Buffer.from(m[2]);
  return want.length === got.length && timingSafeEqual(want, got) ? m[1] : null;
}

/* ------------------------------------------------------------------ */
/* Booking                                                             */
/* ------------------------------------------------------------------ */

export const jobLength = (quote: JobQuote): JobLength => ({
  workMinutes: quote.minutes,
  doneBy: jobsDoneBy,
});

export type JobSummary = {
  name: string;
  size: string;
  lines: { label: string; amount: number }[];
  tripFee: number;
  total: number;
  length: string;
  plan?: { label: string; perVisit: number };
  /** Discounts already taken off `total`: neighbor deal, referrals, plans. */
  savings?: { label: string; amount: number }[];
  /** The plan's first year, paid at this first visit. */
  prepaid?: { visits: number; perVisit: number; total: number };
  /** A gift certificate to use at the job, and its balance. */
  gift?: { code: string; balance: number };
};

export type JobBookResult =
  | {
      ok: true;
      token: string;
      neighbor: string | null;
      slot: PublicSlot;
      address: string;
      job: JobSummary;
      /** The customer's own referral code, for their share link. */
      refCode?: string;
      /** "December 2027", when the customer asked for a due-again text. */
      remindAround?: string;
      emailed: boolean;
      ics: { uid: string; start: number; end: number };
    }
  | {
      ok: false;
      error:
        | "invalid"
        | "gift"
        | "outside_area"
        | "plan_zone"
        | "too_long"
        | "slot_gone"
        | "slot_taken"
        | "busy";
    };

/** Discounts taken off a job's total, in the order they were applied. */
const savingsOf = (j: JobDetails) => [
  ...(j.secondPlanOff
    ? [{ label: "Second plan at your home", amount: j.secondPlanOff }]
    : []),
  ...(j.prepaid?.off
    ? [{ label: "Year paid up front", amount: j.prepaid.off }]
    : []),
  ...(j.promoOff
    ? [{ label: promoSavingLabel(j.promo), amount: j.promoOff }]
    : []),
  ...(j.neighborOff ? [{ label: "Neighbor deal", amount: j.neighborOff }] : []),
  ...(j.referralOff
    ? [{ label: "Friend referral", amount: j.referralOff }]
    : []),
  ...(j.creditOff
    ? [{ label: "Your referral credit", amount: j.creditOff }]
    : []),
];

const toSummary = (j: JobDetails, perVisit?: number): JobSummary => {
  const savings = savingsOf(j);
  return {
    name: j.name,
    size: j.size,
    lines: j.lines,
    tripFee: j.tripFee,
    total: j.total,
    length: formatMinutes(j.minutes),
    ...(j.plan && perVisit !== undefined
      ? { plan: { label: j.plan.label, perVisit } }
      : {}),
    ...(savings.length > 0 ? { savings } : {}),
    ...(j.prepaid
      ? {
          prepaid: {
            visits: j.prepaid.visits,
            perVisit: j.prepaid.perVisit,
            total: j.prepaid.total,
          },
        }
      : {}),
    ...(j.gift ? { gift: j.gift } : {}),
  };
};

/** Plain-text price lines for emails. */
const priceLines = (j: JobDetails) => [
  ...j.lines.map((l) => `  ${l.label}: ${dollars(l.amount)}`),
  ...(j.tripFee ? [`  Trip fee: ${dollars(j.tripFee)}`] : []),
  ...savingsOf(j).map((s) => `  ${s.label}: ${dollars(-s.amount)}`),
  `  Total: ${dollars(j.total)}`,
  ...(j.prepaid
    ? [
        `  Paid at this visit for the plan's first year: ${j.prepaid.visits} visits, ${dollars(j.prepaid.total)}`,
      ]
    : []),
];

/** Books a job at its price: checks the price, the area and the time, saves it, sends emails. */
export async function bookJob(deps: Deps, d: JobData): Promise<JobBookResult> {
  const b = settings();
  const priced = quoteJob({ ...d.job, zip: d.zip });
  if (!priced.ok) {
    if (priced.error === "zone") return { ok: false, error: "outside_area" };
    if (priced.error === "plan_zone") return { ok: false, error: "plan_zone" };
    return { ok: false, error: "invalid" };
  }
  const q = priced.quote;
  const length = jobLength(q);
  if (candidateSlots(b, deps.now(), length).length === 0)
    return { ok: false, error: "too_long" };
  const slot = findSlot(b, deps.now(), d.slot, length);
  if (!slot || !inSeason(q.offer, slot.date))
    return { ok: false, error: "slot_gone" };

  const neighborOf = d.neighbor
    ? readNeighborToken(deps.linkSecret, d.neighbor)
    : null;

  // A gift certificate code must be real and have money left.
  let gift: JobDetails["gift"];
  if (d.gift) {
    const code = normalizeGiftCode(d.gift);
    const g = code ? await deps.store.getGift(code) : null;
    if (!g || g.balance <= 0) return { ok: false, error: "gift" };
    gift = { code: g.code, balance: g.balance };
  }

  // Promotions with money off running today (owner page, Promotions tab).
  const deals = promoDeals(
    livePromos(
      await deps.store.listPromos().catch(() => []),
      promoToday(deps.now()),
    ),
  );

  const release = await lockDay(deps.store, slot.date);
  if (!release) return { ok: false, error: "busy" };
  let visit: VisitRecord;
  let plan: PlanRecord | null = null;
  let neighborNote = "";
  let refs: ReferralUse = { referrer: null, own: null };
  let repriced: { plan: PlanRecord; was: number }[] = [];
  try {
    if (openSlots([slot], await dayBusy(deps.store, slot.date)).length === 0)
      return { ok: false, error: "slot_taken" };

    const id = deps.newId("v");
    const job: JobDetails = {
      offer: q.offer.id,
      name: q.offer.name,
      size: q.size,
      lines: q.lines,
      tripFee: q.tripFee,
      zone: q.zone ?? 0,
      total: q.total,
      minutes: q.minutes,
      ...(q.plan
        ? {
            plan: {
              id: q.plan.id,
              label: q.plan.label,
              everyWeeks: q.plan.everyWeeks,
            },
          }
        : {}),
    };

    // Second plan at the same home: this plan and the others cost less.
    const others = q.plan && secondPlan ? await plansAtHome(deps.store, d) : [];
    let planPrice = q.total;
    if (others.length > 0) {
      job.secondPlanOff = secondPlanOff(q.total);
      job.total -= job.secondPlanOff;
      planPrice -= job.secondPlanOff;
    }

    // The plan's first year paid up front: each visit that year costs less.
    const year =
      q.plan && d.prepay === "yes"
        ? prepayFor(planPrice, q.plan.everyWeeks)
        : null;
    if (year) {
      job.prepaid = {
        visits: year.visits,
        perVisit: year.perVisit,
        off: planPrice - year.perVisit,
        total: 0,
      };
      job.total -= job.prepaid.off;
    }

    // A promotion: the one that takes the most off this visit. Promotions
    // don't stack with each other.
    const deal = bestPromo(deals, q.offer.id, job.total);
    if (deal) {
      job.promoOff = deal.amount;
      job.promo = deal.deal.headline;
      job.total -= deal.amount;
    }

    // Neighbor deal: a neighbor in the same ZIP code booked a job the same day.
    if (neighborOf && neighborDiscount > 0) {
      const ref = await deps.store.getVisit(neighborOf);
      if (
        ref?.job &&
        ref.date === slot.date &&
        ref.zip.slice(0, 5) === d.zip.slice(0, 5)
      ) {
        job.neighborOff = Math.min(neighborDiscount, job.total);
        job.total -= job.neighborOff;
        if (!ref.job.neighborOff) {
          ref.job.neighborOff = Math.min(neighborDiscount, ref.job.total);
          ref.job.total -= ref.job.neighborOff;
          await deps.store.putVisit(ref, visitExpiry(b, ref));
          neighborNote = `${ref.name} (${ref.street}) also gets ${dollars(ref.job.neighborOff)} off: new total ${dollars(ref.job.total)}.`;
        }
      }
    }

    // Friend referral and the customer's own referral credit.
    refs = await applyReferrals(deps.store, job, d);

    // The year paid up front: this visit (after its discounts) and the rest.
    if (job.prepaid)
      job.prepaid.total =
        job.total + job.prepaid.perVisit * (job.prepaid.visits - 1);
    if (gift) job.gift = gift;

    visit = {
      id,
      kind: "job",
      job,
      slot: slot.id,
      date: slot.date,
      start: slot.start,
      arrivalEnd: slot.arrivalEnd,
      blockEnd: slot.blockEnd,
      services: q.offer.service ? [q.offer.service] : [],
      name: d.name,
      phone: d.phone,
      email: d.email,
      street: d.street,
      city: d.city,
      zip: d.zip,
      notes: d.notes,
      createdAt: deps.now(),
    };
    await deps.store.putVisit(visit, visitExpiry(b, visit));
    await deps.store.putEntry(
      slot.date,
      visit.id,
      { kind: "visit", start: slot.start, end: slot.blockEnd },
      dayExpiry(b, slot.date),
    );
    if (q.plan) {
      plan = {
        id: planIdFor(visit.id),
        visitId: visit.id,
        offer: q.offer.id,
        name: q.offer.name,
        size: q.size,
        label: q.plan.label,
        everyWeeks: q.plan.everyWeeks,
        firstDate: slot.date,
        time: localParts(slot.start, b.timeZone).time,
        heldMinutes: jobHeldMinutes(b, length),
        perVisit: planPrice,
        ...(job.secondPlanOff ? { fullPerVisit: q.total } : {}),
        ...(job.prepaid
          ? {
              prepaid: {
                visits: job.prepaid.visits,
                perVisit: job.prepaid.perVisit,
                total: job.prepaid.total,
                until: prepaidUntil(
                  slot.date,
                  job.prepaid.visits,
                  q.plan.everyWeeks,
                ),
              },
            }
          : {}),
        customer: {
          name: d.name,
          phone: d.phone,
          email: d.email,
          street: d.street,
          city: d.city,
          zip: d.zip,
        },
        notes: d.notes,
        createdAt: deps.now(),
      };
      await deps.store.putPlan(plan);
      repriced = await addSecondPlanSaving(deps.store, others);
    }
  } finally {
    await release();
  }

  const own = await saveReferrals(
    deps.store,
    deps.now(),
    () => deps.newId("r"),
    { name: d.name, phone: d.phone },
    refs,
  );
  const refLink = own ? absoluteUrl(`/book?ref=${own.code}`) : null;
  const referralNote = refs.referrer
    ? `Referred by ${refs.referrer.name} (${refs.referrer.phone}). They now have ${refs.referrer.credits} referral ${refs.referrer.credits === 1 ? "credit" : "credits"} for ${referral?.referrerPercent}% off their next job.`
    : "";

  // "Text me when it's due again": only when ticked, only for jobs that come
  // due again, and not with a repeat plan (that is booked already).
  const months = q.offer.remindMonths;
  const reminder: ReminderRecord | null =
    d.remind === "yes" && months && !plan
      ? {
          id: visit.id,
          offer: q.offer.id,
          job: q.offer.name,
          name: visit.name,
          phone: visit.phone,
          lastDate: visit.date,
          due: addMonths(visit.date, months),
          createdAt: deps.now(),
        }
      : null;
  if (reminder) await deps.store.putReminder(reminder);
  const remindAround = reminder ? formatMonth(reminder.due) : null;

  const pub = toPublic(slot, b.timeZone);
  const address = addressOf(visit);
  const token = visitToken(deps.linkSecret, visit.id);
  const share =
    neighborDiscount > 0 ? neighborToken(deps.linkSecret, visit.id) : null;
  const job = visit.job!;
  const verb = business.phone.texts ? "call or text" : "call";
  const planLine = plan
    ? `Plan:    ${plan.label}, ${dollars(plan.perVisit)} each visit, same weekday and window`
    : null;
  const prepaidLine =
    plan?.prepaid && job.prepaid
      ? `First year paid up front: ${job.prepaid.visits} visits through ${formatDay(plan.prepaid.until)}, ${dollars(job.prepaid.total)} in all, paid at the first visit.`
      : null;
  const today = localParts(deps.now(), b.timeZone).date;
  const repricedNote = repriced
    .map(({ plan: p, was }) => {
      const line = `${p.name} (${p.label.toLowerCase()}) at this home is now ${dollars(p.perVisit)} a visit, was ${dollars(was)}.`;
      if (!p.prepaid) return line;
      // Its year was paid up front at the old price: the visits still to
      // come get the saving too.
      const left =
        p.firstDate >= today
          ? p.prepaid.visits
          : (unusedPrepaid(p, today)?.visits ?? 0);
      const off = secondPlanOff(p.prepaid.perVisit);
      return left > 0 && off > 0
        ? `${line} Its year paid up front has ${left} ${left === 1 ? "visit" : "visits"} to go, so take ${dollars(off * left)} off what they paid or still owe for it.`
        : line;
    })
    .join(" ");

  await deps.notify({
    to: "owner",
    subject: `New job: ${job.name}, ${pub.day}, ${pub.window}, ${visit.city}, ${dollars(job.total)}`,
    text: [
      `A job was booked and priced on the ${business.name} website.`,
      "",
      `What:    ${job.name} (${job.size})`,
      `When:    ${pub.day}, arrival window ${pub.window}`,
      `Length:  about ${formatMinutes(job.minutes)}`,
      `Where:   ${address}`,
      ...(planLine ? [planLine] : []),
      ...(remindAround
        ? [
            `Reminder: wants a text when it is due again, around ${remindAround}. It will show on your owner page.`,
          ]
        : []),
      ...(prepaidLine
        ? [`Prepaid: ${prepaidLine} Collect it at the first visit.`]
        : []),
      ...(job.gift
        ? [
            `Gift:    certificate ${job.gift.code}, ${dollars(job.gift.balance)} left. After the job, take it off on the Gift certificates tab of your owner page.`,
          ]
        : []),
      "",
      "Price:",
      ...priceLines(job),
      ...(job.secondPlanOff
        ? [
            "",
            `Second plan: this home already has a plan, so each plan is ${secondPlan?.percent}% less. ${repricedNote} Let them know.`.replace(
              /\s+/g,
              " ",
            ),
          ]
        : []),
      ...(neighborNote ? ["", `Neighbor deal: ${neighborNote}`] : []),
      ...(referralNote ? ["", `Referral: ${referralNote}`] : []),
      ...(job.creditOff
        ? ["", "Referral credit: this customer used one of their credits."]
        : []),
      "",
      `Name:    ${visit.name}`,
      `Phone:   ${visit.phone}`,
      `Email:   ${visit.email || "(not given)"}`,
      `Notes:   ${visit.notes || "(none)"}`,
      "",
      `Consent: agreed to the booking terms and to be contacted about this job${remindAround ? ", and asked for a reminder text when it is due again" : ""} (${new Date(visit.createdAt).toISOString()})`,
      "",
      `See your calendar: ${absoluteUrl("/admin")}`,
      "Open the attached file to add this job to your phone's calendar.",
    ].join("\n"),
    replyTo: visit.email || undefined,
    ics: { filename: "job.ics", content: visitIcs(visit, true, deps.now()) },
  });

  const prep = getOffer(job.offer)?.prep;
  const emailed = visit.email
    ? await deps.notify({
        to: visit.email,
        subject: `Booked: ${job.name} with ${business.name}, ${pub.day}, ${pub.window}`,
        text: [
          `Hi ${visit.name},`,
          "",
          `Your ${job.name.toLowerCase()} with ${business.name} is booked.`,
          "",
          `When:   ${pub.day}, arrival window ${pub.window}`,
          `Where:  ${address}`,
          `What:   ${job.name} (${job.size})`,
          ...(planLine ? [planLine.replace("Plan:    ", "Plan:   ")] : []),
          "",
          "Your price:",
          ...priceLines(job),
          "",
          "This is the price as long as the job matches what you entered. If it does not, we tell you the new price before we start, and you can say no at no charge.",
          ...(prepaidLine
            ? [
                "",
                `${prepaidLine} If you stop the plan, we refund the visits you have not had.`,
              ]
            : []),
          ...(job.gift
            ? [
                "",
                `Gift certificate ${job.gift.code}: it has ${dollars(job.gift.balance)} left, and we take it off your total when we finish.`,
              ]
            : []),
          ...(prep ? ["", `Before we come: ${prep}`] : []),
          ...(remindAround
            ? [
                "",
                `Reminder: you asked for a text when your ${job.name.toLowerCase()} is due again. We will send it around ${remindAround}. If you change your mind, just tell us.`,
              ]
            : []),
          ...(share
            ? [
                "",
                `Neighbor deal: send this link to a neighbor in your ZIP code. If they book a job for the same day, you each get ${dollars(neighborDiscount)} off: ${absoluteUrl(`/book?neighbor=${share}`)}`,
              ]
            : []),
          ...(refLink && referral
            ? [
                "",
                `Refer a friend: send them this link. They get ${referral.friendPercent}% off their first job, and you get ${referral.referrerPercent}% off your next one: ${refLink}`,
              ]
            : []),
          "",
          `To cancel${plan ? " or stop your plan" : ""}, use this link: ${absoluteUrl(`/quote/manage#${token}`)}`,
          `To change the time, ${verb} ${business.phone.display}.`,
          "",
          business.name,
        ].join("\n"),
        ics: {
          filename: "booking.ics",
          content: visitIcs(visit, false, deps.now()),
        },
      })
    : false;

  return {
    ok: true,
    token,
    neighbor: share,
    slot: pub,
    address,
    job: toSummary(job, plan?.perVisit),
    ...(own ? { refCode: own.code } : {}),
    ...(remindAround ? { remindAround } : {}),
    emailed,
    ics: {
      uid: `${visit.id}@gutter-guys`,
      start: visit.start,
      end: visit.arrivalEnd,
    },
  };
}
