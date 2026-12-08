import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { business, type Booking } from "@config/business";
import { homeZones, membership } from "@config/offers";
import {
  addDays,
  addMonths,
  buildIcs,
  candidateSlots,
  DATE_RE,
  datesBetween,
  findSlot,
  formatClock,
  formatDay,
  formatMonth,
  formatWindow,
  localParts,
  openSlots,
  repeatDates,
  timeRange,
  wholeDay,
  zonedTimeToUtc,
  type Interval,
  type JobLength,
  type Slot,
} from "./booking";
import {
  visitServiceOptions,
  type BlockInput,
  type VisitData,
} from "./bookingSchema";
import {
  homeKey,
  isPrepaid,
  removeSecondPlanSaving,
  unusedPrepaid,
} from "./homePlans";
import { dollars, formatMinutes, getOffer, planAllowed } from "./jobPrice";
import {
  memberVisitDates,
  membershipCovers,
  membershipFrom,
  membershipMaxSqft,
  membershipMisfit,
  membershipShown,
  unpaidDues,
} from "./membership";
import type {
  DayEntry,
  MemberRecord,
  PlanRecord,
  Store,
  VisitRecord,
} from "./store";
import { absoluteUrl } from "./site";
import { ownerReferrals, undoReferrals, type OwnerReferral } from "./referrals";
import { zipZone } from "./zipZones";

/**
 * Free quote visits on the site's own calendar. The database and email come
 * in as `deps`, so tests can run every step with an in-memory store.
 */

const DAY = 86_400_000;

export type Notice = {
  to: "owner" | string;
  subject: string;
  text: string;
  replyTo?: string;
  /** A calendar file to attach. */
  ics?: { filename: string; content: string };
};

export type Deps = {
  store: Store;
  /** Signs the customer's cancel link. */
  linkSecret: string;
  /** Sends one email. Never throws; false when it was not sent. */
  notify: (m: Notice) => Promise<boolean>;
  now: () => number;
  /** Random id for a visit ("v_..."), time off ("b_..."), a referral ("r_...") or a member ("m_..."). */
  newId: (prefix: "v" | "b" | "r" | "m") => string;
};

export const newId = (prefix: "v" | "b" | "r" | "m") =>
  `${prefix}_${randomBytes(10).toString("hex")}`;

export const settings = (): Booking => {
  if (!business.booking) throw new Error("Booking is not configured");
  return business.booking;
};

export type PublicSlot = {
  id: string;
  date: string;
  day: string;
  window: string;
  /** We already have a job in the customer's ZIP code that day. */
  nearby?: boolean;
};

export const toPublic = (s: Slot, tz: string): PublicSlot => ({
  id: s.id,
  date: s.date,
  day: formatDay(s.date),
  window: formatWindow(s, tz),
});

export const serviceLabels = (values: string[]) =>
  values.map((v) => visitServiceOptions.find((o) => o.value === v)?.label ?? v);

/** When a day's entries and a visit's details are deleted. */
export const dayExpiry = (b: Booking, date: string) =>
  wholeDay(date, b.timeZone).end + b.keepDays * DAY;
export const visitExpiry = (b: Booking, v: { arrivalEnd: number }) =>
  v.arrivalEnd + b.keepDays * DAY;

async function busyOn(store: Store, from: string, to: string) {
  const dates = await store.activeDates(from, to);
  return store.days(dates);
}

const intervals = (
  days: Record<string, Record<string, DayEntry>>,
): Interval[] => Object.values(days).flatMap((d) => Object.values(d));

/** One repeat visit of a plan on a date. */
export type Repeat = {
  plan: PlanRecord;
  date: string;
  start: number;
  end: number;
};

/** Repeat visits of every active plan from `from` to `to`. */
/**
 * Repeat visits of plans from `from` to `to`. A plan's first visit is a
 * booked visit of its own, so it is left out, except for a member's
 * visits, which have no booked first visit.
 */
export function planRepeats(
  plans: PlanRecord[],
  from: string,
  to: string,
  timeZone: string,
): Repeat[] {
  return plans.flatMap((plan) =>
    (plan.member
      ? memberVisitDates(plan, from, to)
      : repeatDates(plan.firstDate, plan.everyWeeks, from, to)
    ).map((date) => {
      const start = zonedTimeToUtc(date, plan.time, timeZone);
      return { plan, date, start, end: start + plan.heldMinutes * 60_000 };
    }),
  );
}

/** Everything busy from `from` to `to`: visits, jobs, time off and plan repeats. */
export async function busyIntervals(
  store: Store,
  from: string,
  to: string,
): Promise<Interval[]> {
  const b = settings();
  const [days, plans] = await Promise.all([
    busyOn(store, from, to),
    store.listPlans(),
  ]);
  return [...intervals(days), ...planRepeats(plans, from, to, b.timeZone)];
}

/**
 * Open arrival windows, soonest first. With `job`, windows that fit that
 * job. With `zip`, days we already work in that ZIP code are marked
 * `nearby`, so customers can pick them and the route stays tight.
 */
export async function listOpenSlots(
  deps: Deps,
  job?: JobLength,
  zip?: string,
): Promise<PublicSlot[]> {
  const b = settings();
  const all = candidateSlots(b, deps.now(), job);
  if (all.length === 0) return [];
  const from = all[0].date;
  const to = all.at(-1)!.date;
  const [busy, near] = await Promise.all([
    busyIntervals(deps.store, from, to),
    zip ? nearbyDates(deps.store, zip, from, to) : new Set<string>(),
  ]);
  return openSlots(all, busy).map((s) => ({
    ...toPublic(s, b.timeZone),
    ...(near.has(s.date) ? { nearby: true } : {}),
  }));
}

const zip5 = (zip: string) => zip.trim().slice(0, 5);

/**
 * Dates from `from` to `to` with a booked visit or a plan visit in this
 * ZIP code. Only dates leave this function, never who or where.
 */
export async function nearbyDates(
  store: Store,
  zip: string,
  from: string,
  to: string,
): Promise<Set<string>> {
  const want = zip5(zip);
  const out = new Set<string>();
  if (!/^\d{5}$/.test(want)) return out;
  const [days, plans] = await Promise.all([
    busyOn(store, from, to),
    store.listPlans(),
  ]);
  const ids = Object.values(days).flatMap((d) =>
    Object.entries(d)
      .filter(([, e]) => e.kind === "visit")
      .map(([id]) => id),
  );
  for (const v of await store.getVisits(ids))
    if (v && zip5(v.zip) === want) out.add(v.date);
  const local = plans.filter((p) => zip5(p.customer.zip) === want);
  for (const r of planRepeats(local, from, to, settings().timeZone))
    out.add(r.date);
  return out;
}

/* ------------------------------------------------------------------ */
/* Cancel links                                                        */
/* ------------------------------------------------------------------ */

const sign = (secret: string, id: string) =>
  createHmac("sha256", secret)
    .update(`visit:${id}`)
    .digest("base64url")
    .slice(0, 32);

/** "<id>.<signature>": proves the holder booked this visit. */
export const visitToken = (secret: string, id: string) =>
  `${id}.${sign(secret, id)}`;

const TOKEN = /^(v_[0-9a-f]{20})\.([A-Za-z0-9_-]{32})$/;

export function readVisitToken(secret: string, token: string): string | null {
  const m = TOKEN.exec(token.trim());
  if (!m) return null;
  const want = Buffer.from(sign(secret, m[1]));
  const got = Buffer.from(m[2]);
  return want.length === got.length && timingSafeEqual(want, got) ? m[1] : null;
}

/* ------------------------------------------------------------------ */
/* Booking                                                             */
/* ------------------------------------------------------------------ */

export type BookResult =
  | {
      ok: true;
      token: string;
      slot: PublicSlot;
      address: string;
      services: string[];
      emailed: boolean;
      ics: { uid: string; start: number; end: number };
    }
  | {
      ok: false;
      error: "slot_gone" | "slot_taken" | "busy" | "outside_visit_zone";
    };

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Waits briefly for a day's lock, so two bookings never check the same day at once. */
export async function lockDay(store: Store, date: string) {
  for (let i = 0; i < 6; i++) {
    const release = await store.lock(`day:${date}`, 8000);
    if (release) return release;
    await pause(150 + i * 100);
  }
  return null;
}

export const addressOf = (v: { street: string; city: string; zip: string }) =>
  `${v.street}, ${v.city}, ${business.state} ${v.zip}`;

export function visitIcs(
  v: VisitRecord,
  forOwner: boolean,
  now: number,
  method: "PUBLISH" | "CANCEL" = "PUBLISH",
): string {
  const services = serviceLabels(v.services).join(", ");
  return buildIcs({
    uid: `${v.id}@gutter-guys`,
    start: v.start,
    end: v.arrivalEnd,
    method,
    now,
    summary: v.job
      ? forOwner
        ? `${v.job.name}: ${v.name}, ${v.city}, ${dollars(v.job.total)}`
        : `${v.job.name} with ${business.name}`
      : forOwner
        ? `Quote visit: ${v.name}, ${v.city}`
        : `Free quote visit with ${business.name}`,
    location: addressOf(v),
    description: v.job
      ? forOwner
        ? `Arrival window. ${v.job.size}. ${v.job.lines.map((l) => l.label).join("; ")}. About ${formatMinutes(v.job.minutes)}. Total ${dollars(v.job.total)}. Phone ${v.phone}.${v.notes ? ` Notes: ${v.notes}` : ""}`
        : `${business.name} arrives in this window. ${v.job.name}, ${dollars(v.job.total)}. Questions: ${business.phone.display}.`
      : forOwner
        ? `Arrival window. ${services}. Phone ${v.phone}.${v.notes ? ` Notes: ${v.notes}` : ""}`
        : `${business.name} arrives in this window to look at the job and give you a price. For: ${services}. Questions: ${business.phone.display}.`,
  });
}

/** Books a free quote visit: checks the time is still open, saves it, sends emails. */
export async function bookVisit(deps: Deps, d: VisitData): Promise<BookResult> {
  const b = settings();
  // Free quote visits are for homes near base; farther out, photos or a booked job.
  const zone = zipZone(d.zip);
  if (zone === null || !homeZones.includes(zone))
    return { ok: false, error: "outside_visit_zone" };
  const slot = findSlot(b, deps.now(), d.slot);
  if (!slot) return { ok: false, error: "slot_gone" };

  const release = await lockDay(deps.store, slot.date);
  if (!release) return { ok: false, error: "busy" };
  let visit: VisitRecord;
  try {
    const busy = await dayBusy(deps.store, slot.date);
    if (openSlots([slot], busy).length === 0)
      return { ok: false, error: "slot_taken" };
    visit = {
      id: deps.newId("v"),
      slot: slot.id,
      date: slot.date,
      start: slot.start,
      arrivalEnd: slot.arrivalEnd,
      blockEnd: slot.blockEnd,
      services: d.services,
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
  } finally {
    await release();
  }

  const pub = toPublic(slot, b.timeZone);
  const services = serviceLabels(visit.services);
  const address = addressOf(visit);
  const token = visitToken(deps.linkSecret, visit.id);
  const verb = business.phone.texts ? "call or text" : "call";

  await deps.notify({
    to: "owner",
    subject: `New quote visit: ${pub.day}, ${pub.window}, ${visit.city}`,
    text: [
      `A free quote visit was booked on the ${business.name} website.`,
      "",
      `When:    ${pub.day}, arrival window ${pub.window}`,
      `Where:   ${address}`,
      `For:     ${services.join(", ")}`,
      "",
      `Name:    ${visit.name}`,
      `Phone:   ${visit.phone}`,
      `Email:   ${visit.email || "(not given)"}`,
      `Notes:   ${visit.notes || "(none)"}`,
      "",
      `Consent: agreed to the booking terms and to be contacted about this visit (${new Date(visit.createdAt).toISOString()})`,
      "",
      `See all your visits and block time off: ${absoluteUrl("/admin")}`,
      "Open the attached file to add this visit to your phone's calendar.",
    ].join("\n"),
    replyTo: visit.email || undefined,
    ics: {
      filename: "quote-visit.ics",
      content: visitIcs(visit, true, deps.now()),
    },
  });

  const emailed = visit.email
    ? await deps.notify({
        to: visit.email,
        subject: `Your free quote visit with ${business.name}: ${pub.day}, ${pub.window}`,
        text: [
          `Hi ${visit.name},`,
          "",
          `Your free quote visit with ${business.name} is booked.`,
          "",
          `When:   ${pub.day}, arrival window ${pub.window}`,
          `Where:  ${address}`,
          `For:    ${services.join(", ")}`,
          "",
          "We will look at the job and give you a price. The quote is free, and you are under no obligation to go ahead.",
          "",
          `To cancel, use this link: ${absoluteUrl(`/quote/manage#${token}`)}`,
          `To change the time, ${verb} ${business.phone.display}.`,
          "",
          business.name,
        ].join("\n"),
        ics: {
          filename: "quote-visit.ics",
          content: visitIcs(visit, false, deps.now()),
        },
      })
    : false;

  return {
    ok: true,
    token,
    slot: pub,
    address,
    services,
    emailed,
    ics: {
      uid: `${visit.id}@gutter-guys`,
      start: visit.start,
      end: visit.arrivalEnd,
    },
  };
}

/** Busy times on one day, plan repeats included. */
export async function dayBusy(store: Store, date: string): Promise<Interval[]> {
  const b = settings();
  const [day, plans] = await Promise.all([
    store.days([date]).then((d) => d[date] ?? {}),
    store.listPlans(),
  ]);
  return [...Object.values(day), ...planRepeats(plans, date, date, b.timeZone)];
}

/* ------------------------------------------------------------------ */
/* Customer's cancel link                                              */
/* ------------------------------------------------------------------ */

export type ViewResult =
  | {
      ok: true;
      /** "none": the first visit has passed and only a repeat plan is left. */
      status: "booked" | "past" | "none";
      day: string;
      window: string;
      services: string[];
      job?: { name: string; total: number };
      /** The repeat plan, while it is active. */
      plan?: { label: string; name: string };
    }
  | { ok: false; error: "bad_token" | "not_found" };

/** "p_<hex>": the plan that started with this visit. */
export const planIdFor = (visitId: string) => `p_${visitId.slice(2)}`;

async function loadByToken(deps: Deps, token: string) {
  const id = readVisitToken(deps.linkSecret, token);
  if (!id) return { error: "bad_token" as const };
  const [visit, plan] = await Promise.all([
    deps.store.getVisit(id),
    deps.store.getPlan(planIdFor(id)),
  ]);
  if (!visit && !plan) return { error: "not_found" as const };
  return { visit, plan };
}

/** What the cancel page shows. No names, phone numbers or addresses. */
export async function viewVisit(
  deps: Deps,
  token: string,
): Promise<ViewResult> {
  const r = await loadByToken(deps, token);
  if (r.error !== undefined) return { ok: false, error: r.error };
  const b = settings();
  const plan = r.plan
    ? { plan: { label: r.plan.label, name: r.plan.name } }
    : {};
  if (!r.visit)
    return {
      ok: true,
      status: "none",
      day: "",
      window: "",
      services: [],
      ...plan,
    };
  const v = r.visit;
  return {
    ok: true,
    status: v.start <= deps.now() ? "past" : "booked",
    day: formatDay(v.date),
    window: formatWindow(
      { start: v.start, arrivalEnd: v.arrivalEnd },
      b.timeZone,
    ),
    services: v.job ? [v.job.name] : serviceLabels(v.services),
    ...(v.job ? { job: { name: v.job.name, total: v.job.total } } : {}),
    ...plan,
  };
}

const kindWord = (v: VisitRecord) =>
  v.kind === "job" ? "booking" : "quote visit";

/** Removes a visit from the calendar and tells the other side. */
async function removeVisit(
  deps: Deps,
  visit: VisitRecord,
  by: "customer" | "owner",
): Promise<boolean> {
  const b = settings();
  await deps.store.removeEntry(visit.date, visit.id);
  await deps.store.deleteVisit(visit.id);
  await deps.store.removeReminder(visit.id);
  await undoReferrals(deps.store, visit.job, visit.phone);
  const when = `${formatDay(visit.date)}, ${formatWindow(visit, b.timeZone)}`;
  const what = visit.job ? visit.job.name : "Free quote visit";
  if (by === "customer") {
    await deps.notify({
      to: "owner",
      subject: `Cancelled: ${what}, ${when}, ${visit.city}`,
      text: [
        `The customer cancelled this ${kindWord(visit)} online. The time is open again on your calendar.`,
        "",
        `What:   ${what}${visit.job ? `, ${dollars(visit.job.total)}` : ""}`,
        `When:   ${when}`,
        `Name:   ${visit.name}`,
        `Phone:  ${visit.phone}`,
        `Where:  ${addressOf(visit)}`,
        "",
        "Open the attached file to take it off your phone's calendar.",
      ].join("\n"),
      ics: {
        filename: "cancelled.ics",
        content: visitIcs(visit, true, deps.now(), "CANCEL"),
      },
    });
    return false;
  }
  if (!visit.email) return false;
  const verb = business.phone.texts ? "call or text" : "call";
  return deps.notify({
    to: visit.email,
    subject: `Your ${business.name} ${kindWord(visit)} on ${formatDay(visit.date)} is cancelled`,
    text: [
      `Hi ${visit.name},`,
      "",
      `We had to cancel your ${visit.job ? visit.job.name.toLowerCase() : "free quote visit"} on ${when}. Sorry about that.`,
      `Please ${verb} ${business.phone.display}, or book a new time at ${absoluteUrl(visit.job ? "/book" : "/quote")}.`,
      "",
      business.name,
    ].join("\n"),
    ics: {
      filename: "cancelled.ics",
      content: visitIcs(visit, false, deps.now(), "CANCEL"),
    },
  });
}

/**
 * Stops a repeat plan. The customer's details in it are deleted. Returns
 * what the owner must follow up on: a refund for visits paid up front, and
 * another plan at the home that went back to its full price.
 */
async function stopPlan(
  deps: Deps,
  plan: PlanRecord,
  by: "customer" | "owner",
): Promise<string[]> {
  await deps.store.removePlan(plan.id);
  const today = localParts(deps.now(), settings().timeZone).date;
  const unused = unusedPrepaid(plan, today);
  const back = await removeSecondPlanSaving(deps.store, plan);
  const notes = [
    ...(unused
      ? [
          `Paid up front: refund ${dollars(unused.refund)} for ${unused.visits} ${unused.visits === 1 ? "visit" : "visits"} not done yet.`,
        ]
      : []),
    ...back.map(
      (p) =>
        `Their ${p.name.toLowerCase()} plan is the only one left at this home, so it goes back to ${dollars(p.perVisit)} a visit.`,
    ),
  ];
  if (by !== "customer") return notes;
  await deps.notify({
    to: "owner",
    subject: `Plan stopped: ${plan.name}, ${plan.customer.city}`,
    text: [
      "The customer stopped this repeat plan online. Its repeat visits are off your calendar.",
      "",
      `Plan:   ${plan.name}, ${plan.label.toLowerCase()}`,
      `Name:   ${plan.customer.name}`,
      `Phone:  ${plan.customer.phone}`,
      `Where:  ${addressOf(plan.customer)}`,
      ...(notes.length > 0 ? ["", ...notes] : []),
    ].join("\n"),
  });
  return notes;
}

/**
 * Cancels from the customer's link: the booked visit, any time before its
 * arrival window starts, and the repeat plan it started, if any.
 */
export async function cancelByToken(
  deps: Deps,
  token: string,
): Promise<
  | { ok: true; planStopped: boolean }
  | { ok: false; error: "bad_token" | "not_found" | "too_late" }
> {
  const r = await loadByToken(deps, token);
  if (r.error !== undefined) return { ok: false, error: r.error };
  const upcoming = r.visit && r.visit.start > deps.now();
  if (!upcoming && !r.plan) return { ok: false, error: "too_late" };
  if (upcoming && r.visit) await removeVisit(deps, r.visit, "customer");
  if (r.plan) await stopPlan(deps, r.plan, "customer");
  return { ok: true, planStopped: Boolean(r.plan) };
}

/* ------------------------------------------------------------------ */
/* Owner page                                                          */
/* ------------------------------------------------------------------ */

export type OwnerVisit = {
  kind: "visit";
  id: string;
  date: string;
  start: number;
  when: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  services: string[];
  notes: string;
  bookedAt: number;
  /** Jobs booked online with a price. */
  job?: {
    name: string;
    size: string;
    lines: string[];
    total: number;
    tripFee: number;
    length: string;
    plan?: string;
    neighborOff?: number;
    /** Dollars off for the home's second plan. */
    secondPlanOff?: number;
    /** Dollars off from a promotion, and its headline. */
    promoOff?: number;
    promo?: string;
    /** The plan's first year, to collect at this visit. */
    prepaid?: { visits: number; total: number };
    /** A gift certificate the customer gave when booking. */
    gift?: { code: string; balance: number };
    /** What the customer should get ready, for the reminder text. */
    prep?: string;
    /**
     * For a one-time job that has plans: the first plan this home can get,
     * with a booking link, offered in the "Job done" text.
     */
    planPitch?: { label: string; factor: number; link: string };
    /** The home care membership, for homes with two or more jobs or plans. */
    memberPitch?: MemberPitch;
  };
};

/** The home care membership in a "Job done" text. */
export type MemberPitch = {
  /** The lowest monthly price. */
  monthly: number;
  /** "gutters, windows inside and out, dryer vent and trash cans" */
  covers: string;
  /** The largest home it covers. */
  maxSqft: number;
  link: string;
};

/** A repeat visit of a plan. Not stored on its own: it repeats from the first visit. */
export type OwnerRepeat = {
  kind: "repeat";
  /** The plan id. */
  id: string;
  date: string;
  start: number;
  when: string;
  name: string;
  phone: string;
  address: string;
  plan: string;
  total: number;
  /** Paid for up front with the plan's first year: nothing to collect. */
  prepaid?: boolean;
  /** The job's name and what the customer should get ready, for the reminder text. */
  job?: string;
  prep?: string;
  /**
   * A home care member's visit: nothing to collect for the visit itself.
   * `due` is any monthly payment due by that day and not paid yet.
   */
  member?: { due: number };
  /** The home care membership, for homes with two or more plans. */
  memberPitch?: MemberPitch;
};

/** An active repeat plan, for the owner's list of plans. */
export type OwnerPlan = {
  id: string;
  name: string;
  label: string;
  customer: string;
  phone: string;
  address: string;
  perVisit: number;
  since: string;
  /** Savings on this plan: the second-plan saving, a year paid up front. */
  notes: string[];
};

export type OwnerBlock = {
  kind: "block";
  id: string;
  date: string;
  start: number;
  when: string;
  note: string;
};

export type OwnerDay = {
  date: string;
  day: string;
  items: (OwnerVisit | OwnerBlock | OwnerRepeat)[];
};

/** How far ahead the owner page lists visits and time off. */
const OWNER_DAYS_AHEAD = 400;
/** How far ahead the owner page lists repeat visits of plans. */
const OWNER_REPEAT_DAYS = 60;

function blockLabel(e: DayEntry, date: string, tz: string): string {
  const day = wholeDay(date, tz);
  if (e.start <= day.start && e.end >= day.end) return "All day";
  if (e.end >= day.end)
    return `${formatClock(localParts(e.start, tz).time)} to midnight`;
  return formatWindow({ start: e.start, arrivalEnd: e.end }, tz);
}

/**
 * The first plan a one-time job could move to, if the home's ZIP code
 * allows it, with a booking link that has the job, plan and ZIP filled in.
 */
function planPitch(
  offerId: string,
  zip: string,
): { label: string; factor: number; link: string } | undefined {
  const o = getOffer(offerId);
  if (!o || o.planOnly) return undefined;
  const zone = zipZone(zip);
  const pl = o.plans?.find((p) => planAllowed(p, zone));
  if (!pl) return undefined;
  const q = new URLSearchParams({ offer: o.id, plan: pl.id });
  if (/^\d{5}$/.test(zip.slice(0, 5))) q.set("location", zip.slice(0, 5));
  return {
    label: pl.label,
    factor: pl.factor,
    link: absoluteUrl(`/book?${q.toString()}`),
  };
}

/**
 * Offers the membership in the "Job done" text to homes that are not
 * members and have two or more jobs or plans on record, within reach.
 */
function memberPitcher(
  visits: VisitRecord[],
  plans: PlanRecord[],
  members: MemberRecord[],
): (home: { street: string; zip: string }) => MemberPitch | undefined {
  if (!membership || !membershipShown()) return () => undefined;
  const memberHomes = new Set(members.map(homeKey));
  const work = new Map<string, Set<string>>();
  const count = (home: string, what: string) =>
    work.set(home, (work.get(home) ?? new Set<string>()).add(what));
  // A plan's first visit and the plan count once.
  for (const v of visits)
    if (v.job) count(homeKey(v), v.job.plan ? planIdFor(v.id) : v.id);
  for (const p of plans) if (!p.member) count(homeKey(p.customer), p.id);
  const pitch: MemberPitch = {
    monthly: membershipFrom(),
    covers: membershipCovers(),
    maxSqft: membershipMaxSqft(),
    // The membership page (pages.membership.path).
    link: absoluteUrl("/membership"),
  };
  return (home) => {
    const key = homeKey(home);
    if (memberHomes.has(key) || (work.get(key)?.size ?? 0) < 2)
      return undefined;
    // Only the distance matters here; the text names the home size.
    if (membershipMisfit({ sqft: 0, stories: 1, zip: home.zip }))
      return undefined;
    return pitch;
  };
}

function ownerVisit(
  v: VisitRecord,
  tz: string,
  memberPitch?: MemberPitch,
): OwnerVisit {
  const pitch =
    v.job && !v.job.plan ? planPitch(v.job.offer, v.zip) : undefined;
  return {
    kind: "visit",
    id: v.id,
    date: v.date,
    start: v.start,
    when: formatWindow(v, tz),
    name: v.name,
    phone: v.phone,
    email: v.email,
    address: addressOf(v),
    services: v.job ? [v.job.name] : serviceLabels(v.services),
    notes: v.notes,
    bookedAt: v.createdAt,
    ...(v.job
      ? {
          job: {
            name: v.job.name,
            size: v.job.size,
            lines: v.job.lines.map((l) => l.label),
            total: v.job.total,
            tripFee: v.job.tripFee,
            length: formatMinutes(v.job.minutes),
            ...(v.job.plan ? { plan: v.job.plan.label } : {}),
            ...(v.job.neighborOff ? { neighborOff: v.job.neighborOff } : {}),
            ...(v.job.secondPlanOff
              ? { secondPlanOff: v.job.secondPlanOff }
              : {}),
            ...(v.job.promoOff
              ? { promoOff: v.job.promoOff, promo: v.job.promo ?? "" }
              : {}),
            ...(v.job.prepaid
              ? {
                  prepaid: {
                    visits: v.job.prepaid.visits,
                    total: v.job.prepaid.total,
                  },
                }
              : {}),
            ...(v.job.gift ? { gift: v.job.gift } : {}),
            ...(getOffer(v.job.offer)?.prep
              ? { prep: getOffer(v.job.offer)?.prep }
              : {}),
            ...(pitch ? { planPitch: pitch } : {}),
            ...(memberPitch ? { memberPitch } : {}),
          },
        }
      : {}),
  };
}

/** A customer who asked for a text when their job is due again. */
export type OwnerReminder = {
  id: string;
  name: string;
  phone: string;
  /** "Gutter cleaning" */
  job: string;
  /** "Thursday, December 10" */
  lastDay: string;
  /** "December 2027" */
  dueMonth: string;
  /** The booking page for this job, for the text. */
  bookUrl: string;
};

export type OwnerCalendar = {
  days: OwnerDay[];
  /** Visits and jobs of the last few weeks, newest first, for review requests. */
  recent: OwnerVisit[];
  plans: OwnerPlan[];
  /** Due-again texts to send now (due within REMIND_AHEAD_DAYS), soonest first. */
  dueAgain: OwnerReminder[];
  /** How many more are waiting for later months. */
  dueLater: number;
  /** Customers with referral credits to use. */
  referrals: OwnerReferral[];
  /** This month at a glance. */
  month: OwnerMonth;
};

export type OwnerMonth = {
  /** "December 2026" */
  label: string;
  /** Jobs booked online for this month, and what they add up to. */
  jobs: number;
  booked: number;
  /** What the active repeat plans bring in, on average, each month. */
  plansMonthly: number;
  /** Active home care members, and what they pay each month together. */
  members: number;
  membersMonthly: number;
};

/** Average visits a month for a plan that repeats every `weeks` weeks. */
const perMonth = (weeks: number) => 52 / weeks / 12;

/** A due-again reminder shows on the owner page this many days early. */
export const REMIND_AHEAD_DAYS = 21;
/** Unsent reminders are deleted this long after they were due. */
export const REMIND_KEEP_DAYS = 120;

/**
 * Splits the reminders into those to send now and those for later, and
 * deletes any left unsent long after they were due.
 */
async function dueReminders(
  deps: Deps,
  today: string,
): Promise<{ dueAgain: OwnerReminder[]; dueLater: number }> {
  const all = await deps.store.listReminders();
  const stale = all.filter((r) => r.due < addDays(today, -REMIND_KEEP_DAYS));
  await Promise.all(stale.map((r) => deps.store.removeReminder(r.id)));
  const live = all.filter((r) => !stale.includes(r));
  const soon = addDays(today, REMIND_AHEAD_DAYS);
  return {
    dueAgain: live
      .filter((r) => r.due <= soon)
      .sort((x, y) => x.due.localeCompare(y.due))
      .map((r) => ({
        id: r.id,
        name: r.name,
        phone: r.phone,
        job: r.job,
        lastDay: formatDay(r.lastDate),
        dueMonth: formatMonth(r.due),
        bookUrl: absoluteUrl(`/book?offer=${encodeURIComponent(r.offer)}`),
      })),
    dueLater: live.filter((r) => r.due > soon).length,
  };
}

/** Everything from today on (visits, jobs, plan repeats, time off), recent jobs and active plans. */
export async function ownerCalendar(deps: Deps): Promise<OwnerCalendar> {
  const b = settings();
  const today = localParts(deps.now(), b.timeZone).date;
  const [days, past, plans, reminders, referrals, allMembers] =
    await Promise.all([
      busyOn(deps.store, today, addDays(today, OWNER_DAYS_AHEAD)),
      busyOn(deps.store, addDays(today, -b.keepDays), addDays(today, -1)),
      deps.store.listPlans(),
      dueReminders(deps, today),
      ownerReferrals(deps.store, deps.now()),
      deps.store.listMembers(),
    ]);
  const members = allMembers.filter((m) => !m.stopped);
  const memberById = new Map(members.map((m) => [m.id, m]));
  const visitIds = [...Object.values(days), ...Object.values(past)].flatMap(
    (d) =>
      Object.entries(d)
        .filter(([, e]) => e.kind === "visit")
        .map(([id]) => id),
  );
  const records = new Map(
    (await deps.store.getVisits(visitIds))
      .filter((v): v is VisitRecord => v !== null)
      .map((v) => [v.id, v]),
  );

  const pitchFor = memberPitcher([...records.values()], plans, members);

  const byDate = new Map<string, (OwnerVisit | OwnerBlock | OwnerRepeat)[]>();
  const add = (date: string, item: OwnerVisit | OwnerBlock | OwnerRepeat) =>
    byDate.set(date, [...(byDate.get(date) ?? []), item]);

  for (const [date, entries] of Object.entries(days)) {
    for (const [id, e] of Object.entries(entries)) {
      if (e.kind === "block") {
        add(date, {
          kind: "block",
          id,
          date,
          start: e.start,
          when: blockLabel(e, date, b.timeZone),
          note: e.note ?? "",
        });
        continue;
      }
      const v = records.get(id);
      if (v) add(date, ownerVisit(v, b.timeZone, pitchFor(v)));
    }
  }
  for (const r of planRepeats(
    plans,
    today,
    addDays(today, OWNER_REPEAT_DAYS),
    b.timeZone,
  )) {
    const m = r.plan.member ? memberById.get(r.plan.member) : undefined;
    // A member's visits are deleted when they stop; skip any left behind.
    if (r.plan.member && !m) continue;
    const pitch = m ? undefined : pitchFor(r.plan.customer);
    add(r.date, {
      kind: "repeat",
      id: r.plan.id,
      date: r.date,
      start: r.start,
      when: formatWindow(
        {
          start: r.start,
          arrivalEnd: r.start + b.arrivalWindowMinutes * 60_000,
        },
        b.timeZone,
      ),
      name: r.plan.customer.name,
      phone: r.plan.customer.phone,
      address: addressOf(r.plan.customer),
      plan: m
        ? `Member: ${m.visits.find((x) => x.planId === r.plan.id)?.label ?? r.plan.name}`
        : `${r.plan.name}, ${r.plan.label.toLowerCase()}`,
      ...(m
        ? {
            total: 0,
            member: { due: unpaidDues(m, r.date).length * m.monthly },
          }
        : isPrepaid(r.plan, r.date)
          ? { total: 0, prepaid: true }
          : { total: r.plan.perVisit }),
      ...(pitch ? { memberPitch: pitch } : {}),
      job: r.plan.name,
      ...(getOffer(r.plan.offer)?.prep
        ? { prep: getOffer(r.plan.offer)?.prep }
        : {}),
    });
  }

  const recent = Object.values(past)
    .flatMap((entries) => Object.keys(entries))
    .map((id) => records.get(id))
    .filter((v): v is VisitRecord => v !== undefined)
    .sort((x, y) => y.start - x.start)
    .map((v) => ownerVisit(v, b.timeZone, pitchFor(v)));

  return {
    days: [...byDate]
      .sort(([a], [z]) => a.localeCompare(z))
      .map(([date, items]) => ({
        date,
        day: formatDay(date),
        items: items.sort((x, y) => x.start - y.start),
      })),
    recent,
    plans: plans
      .filter((p) => !p.member)
      .sort((x, y) => x.createdAt - y.createdAt)
      .map((p) => ({
        id: p.id,
        name: p.name,
        label: p.label,
        customer: p.customer.name,
        phone: p.customer.phone,
        address: addressOf(p.customer),
        perVisit: p.perVisit,
        since: formatDay(p.firstDate),
        notes: [
          ...(p.fullPerVisit !== undefined
            ? [
                `Second-plan saving: ${dollars(p.fullPerVisit - p.perVisit)} off each visit`,
              ]
            : []),
          ...(p.prepaid && p.prepaid.until >= today
            ? [
                `Paid up front through ${formatDay(p.prepaid.until)} (${dollars(p.prepaid.total)})`,
              ]
            : []),
        ],
      })),
    ...reminders,
    referrals,
    month: monthSummary(today, [...records.values()], plans, members),
  };
}

/** Jobs booked for this calendar month and the plans' monthly value. */
function monthSummary(
  today: string,
  visits: VisitRecord[],
  plans: PlanRecord[],
  members: MemberRecord[],
): OwnerMonth {
  const thisMonth = visits.filter(
    (v) => v.job && v.date.slice(0, 7) === today.slice(0, 7),
  );
  return {
    label: formatMonth(today),
    jobs: thisMonth.length,
    booked: thisMonth.reduce((sum, v) => sum + (v.job?.total ?? 0), 0),
    plansMonthly: Math.round(
      plans.reduce((sum, p) => sum + p.perVisit * perMonth(p.everyWeeks), 0),
    ),
    members: members.length,
    membersMonthly: members.reduce((sum, m) => sum + m.monthly, 0),
  };
}

/**
 * Owner adds a customer who asked in person or by phone for a text when a
 * job is due again. Same list as the booking form's box.
 */
export async function ownerAddReminder(
  deps: Deps,
  input: { name?: unknown; phone?: unknown; offer?: unknown; date?: unknown },
): Promise<{ ok: true; dueMonth: string } | { ok: false; message: string }> {
  const name = String(input.name ?? "").trim();
  const phone = String(input.phone ?? "").trim();
  const date = String(input.date ?? "");
  const offer = getOffer(String(input.offer ?? ""));
  if (!name || name.length > 100)
    return { ok: false, message: "Please enter the customer's name." };
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 11 || phone.length > 30)
    return { ok: false, message: "Please enter a 10-digit phone number." };
  if (!offer?.remindMonths)
    return { ok: false, message: "Please pick the job." };
  if (!DATE_RE.test(date) || Number.isNaN(Date.parse(date)))
    return { ok: false, message: "Please pick the day of the job." };
  const due = addMonths(date, offer.remindMonths);
  await deps.store.putReminder({
    // Same id format as a booked visit, so the list treats them alike.
    id: deps.newId("v"),
    offer: offer.id,
    job: offer.name,
    name,
    phone,
    lastDate: date,
    due,
    createdAt: deps.now(),
  });
  return { ok: true, dueMonth: formatMonth(due) };
}

/** Owner sent a due-again text (or the customer said no): the reminder is deleted. */
export async function ownerReminderDone(
  deps: Deps,
  id: string,
): Promise<{ ok: boolean }> {
  if (!/^v_[0-9a-f]{20}$/.test(id)) return { ok: false };
  return { ok: await deps.store.removeReminder(id) };
}

/** Owner stops a repeat plan. `notes` says what to follow up on. */
export async function ownerStopPlan(
  deps: Deps,
  id: string,
): Promise<{ ok: boolean; notes?: string[] }> {
  if (!/^p_[0-9a-f]{20}$/.test(id)) return { ok: false };
  const plan = await deps.store.getPlan(id);
  // A member's visits stop with the membership, on the Members tab.
  if (!plan || plan.member) return { ok: false };
  return { ok: true, notes: await stopPlan(deps, plan, "owner") };
}

/** Owner cancels a visit. Returns whether the customer was emailed. */
export async function ownerCancel(
  deps: Deps,
  id: string,
): Promise<{ ok: true; emailed: boolean } | { ok: false; error: "not_found" }> {
  if (!/^v_[0-9a-f]{20}$/.test(id)) return { ok: false, error: "not_found" };
  const visit = await deps.store.getVisit(id);
  if (!visit) return { ok: false, error: "not_found" };
  return { ok: true, emailed: await removeVisit(deps, visit, "owner") };
}

/** Blocks time off on one or more days. Visits already booked stay booked. */
export async function addTimeOff(
  deps: Deps,
  input: BlockInput,
): Promise<
  | { ok: true; days: number; overlapsVisits: number }
  | { ok: false; error: "too_long" }
> {
  const b = settings();
  const dates = datesBetween(input.from, input.to ?? input.from);
  if (dates.length > 120) return { ok: false, error: "too_long" };
  const existing = await deps.store.days(dates);
  let overlapsVisits = 0;
  for (const date of dates) {
    const range =
      input.allDay || !input.start || !input.end
        ? wholeDay(date, b.timeZone)
        : timeRange(date, input.start, input.end, b.timeZone);
    overlapsVisits += Object.values(existing[date] ?? {}).filter(
      (e) => e.kind === "visit" && e.start < range.end && range.start < e.end,
    ).length;
    await deps.store.putEntry(
      date,
      deps.newId("b"),
      { kind: "block", ...range, ...(input.note ? { note: input.note } : {}) },
      dayExpiry(b, date),
    );
  }
  return { ok: true, days: dates.length, overlapsVisits };
}

/** Removes one stretch of time off. */
export async function removeTimeOff(
  deps: Deps,
  date: string,
  id: string,
): Promise<{ ok: boolean }> {
  if (!/^b_[0-9a-f]{20}$/.test(id)) return { ok: false };
  const day = (await deps.store.days([date]))[date] ?? {};
  if (day[id]?.kind !== "block") return { ok: false };
  return { ok: await deps.store.removeEntry(date, id) };
}
