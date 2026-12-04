import { createHmac, timingSafeEqual } from "node:crypto";
import { business } from "@config/business";
import { jobsDoneBy, neighborDiscount, referral } from "@config/offers";
import {
  addMonths,
  findSlot,
  candidateSlots,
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
  quoteJob,
  type JobQuote,
} from "./jobPrice";
import type {
  JobDetails,
  PlanRecord,
  ReminderRecord,
  VisitRecord,
} from "./store";
import { absoluteUrl } from "./site";
import { applyReferrals, saveReferrals, type ReferralUse } from "./referrals";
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
  /** Discounts already taken off `total`: neighbor deal, referrals. */
  savings?: { label: string; amount: number }[];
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
        | "outside_area"
        | "plan_zone"
        | "too_long"
        | "slot_gone"
        | "slot_taken"
        | "busy";
    };

const toSummary = (j: JobDetails, perVisit?: number): JobSummary => ({
  name: j.name,
  size: j.size,
  lines: j.lines,
  tripFee: j.tripFee,
  total: j.total,
  length: formatMinutes(j.minutes),
  ...(j.plan && perVisit !== undefined
    ? { plan: { label: j.plan.label, perVisit } }
    : {}),
  ...(j.neighborOff || j.referralOff || j.creditOff
    ? {
        savings: [
          ...(j.neighborOff
            ? [{ label: "Neighbor deal", amount: j.neighborOff }]
            : []),
          ...(j.referralOff
            ? [{ label: "Friend referral", amount: j.referralOff }]
            : []),
          ...(j.creditOff
            ? [{ label: "Your referral credit", amount: j.creditOff }]
            : []),
        ],
      }
    : {}),
});

/** Plain-text price lines for emails. */
const priceLines = (j: JobDetails) => [
  ...j.lines.map((l) => `  ${l.label}: ${dollars(l.amount)}`),
  ...(j.tripFee ? [`  Trip fee: ${dollars(j.tripFee)}`] : []),
  ...(j.neighborOff ? [`  Neighbor deal: ${dollars(-j.neighborOff)}`] : []),
  ...(j.referralOff ? [`  Friend referral: ${dollars(-j.referralOff)}`] : []),
  ...(j.creditOff ? [`  Your referral credit: ${dollars(-j.creditOff)}`] : []),
  `  Total: ${dollars(j.total)}`,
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
  if (!slot) return { ok: false, error: "slot_gone" };

  const neighborOf = d.neighbor
    ? readNeighborToken(deps.linkSecret, d.neighbor)
    : null;

  const release = await lockDay(deps.store, slot.date);
  if (!release) return { ok: false, error: "busy" };
  let visit: VisitRecord;
  let plan: PlanRecord | null = null;
  let neighborNote = "";
  let refs: ReferralUse = { referrer: null, own: null };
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
        perVisit: q.total,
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
      "",
      "Price:",
      ...priceLines(job),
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
