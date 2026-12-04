import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { business, type Booking } from "@config/business";
import {
  addDays,
  buildIcs,
  candidateSlots,
  datesBetween,
  findSlot,
  formatClock,
  formatDay,
  formatWindow,
  localParts,
  openSlots,
  timeRange,
  wholeDay,
  type Interval,
  type Slot,
} from "./booking";
import {
  visitServiceOptions,
  type BlockInput,
  type VisitData,
} from "./bookingSchema";
import type { DayEntry, Store, VisitRecord } from "./store";
import { absoluteUrl } from "./site";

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
  /** Random id for a visit ("v_...") or time off ("b_..."). */
  newId: (prefix: "v" | "b") => string;
};

export const newId = (prefix: "v" | "b") =>
  `${prefix}_${randomBytes(10).toString("hex")}`;

const settings = (): Booking => {
  if (!business.booking) throw new Error("Booking is not configured");
  return business.booking;
};

export type PublicSlot = {
  id: string;
  date: string;
  day: string;
  window: string;
};

const toPublic = (s: Slot, tz: string): PublicSlot => ({
  id: s.id,
  date: s.date,
  day: formatDay(s.date),
  window: formatWindow(s, tz),
});

export const serviceLabels = (values: string[]) =>
  values.map((v) => visitServiceOptions.find((o) => o.value === v)?.label ?? v);

/** When a day's entries and a visit's details are deleted. */
const dayExpiry = (b: Booking, date: string) =>
  wholeDay(date, b.timeZone).end + b.keepDays * DAY;
const visitExpiry = (b: Booking, v: { arrivalEnd: number }) =>
  v.arrivalEnd + b.keepDays * DAY;

async function busyOn(store: Store, from: string, to: string) {
  const dates = await store.activeDates(from, to);
  return store.days(dates);
}

const intervals = (
  days: Record<string, Record<string, DayEntry>>,
): Interval[] => Object.values(days).flatMap((d) => Object.values(d));

/** Open arrival windows, soonest first. */
export async function listOpenSlots(deps: Deps): Promise<PublicSlot[]> {
  const b = settings();
  const all = candidateSlots(b, deps.now());
  if (all.length === 0) return [];
  const days = await busyOn(deps.store, all[0].date, all.at(-1)!.date);
  return openSlots(all, intervals(days)).map((s) => toPublic(s, b.timeZone));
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
  | { ok: false; error: "slot_gone" | "slot_taken" | "busy" };

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Waits briefly for a day's lock, so two bookings never check the same day at once. */
async function lockDay(store: Store, date: string) {
  for (let i = 0; i < 6; i++) {
    const release = await store.lock(`day:${date}`, 8000);
    if (release) return release;
    await pause(150 + i * 100);
  }
  return null;
}

const addressOf = (v: { street: string; city: string; zip: string }) =>
  `${v.street}, ${v.city}, ${business.state} ${v.zip}`;

function visitIcs(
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
    summary: forOwner
      ? `Quote visit: ${v.name}, ${v.city}`
      : `Free quote visit with ${business.name}`,
    location: addressOf(v),
    description: forOwner
      ? `Arrival window. ${services}. Phone ${v.phone}.${v.notes ? ` Notes: ${v.notes}` : ""}`
      : `${business.name} arrives in this window to look at the job and give you a price. For: ${services}. Questions: ${business.phone.display}.`,
  });
}

/** Books a free quote visit: checks the time is still open, saves it, sends emails. */
export async function bookVisit(deps: Deps, d: VisitData): Promise<BookResult> {
  const b = settings();
  const slot = findSlot(b, deps.now(), d.slot);
  if (!slot) return { ok: false, error: "slot_gone" };

  const release = await lockDay(deps.store, slot.date);
  if (!release) return { ok: false, error: "busy" };
  let visit: VisitRecord;
  try {
    const day = (await deps.store.days([slot.date]))[slot.date] ?? {};
    if (openSlots([slot], Object.values(day)).length === 0)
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

/* ------------------------------------------------------------------ */
/* Customer's cancel link                                              */
/* ------------------------------------------------------------------ */

export type ViewResult =
  | {
      ok: true;
      status: "booked" | "past";
      day: string;
      window: string;
      services: string[];
    }
  | { ok: false; error: "bad_token" | "not_found" };

async function loadByToken(deps: Deps, token: string) {
  const id = readVisitToken(deps.linkSecret, token);
  if (!id) return { error: "bad_token" as const };
  const visit = await deps.store.getVisit(id);
  if (!visit) return { error: "not_found" as const };
  return { visit };
}

/** What the cancel page shows. No names, phone numbers or addresses. */
export async function viewVisit(
  deps: Deps,
  token: string,
): Promise<ViewResult> {
  const r = await loadByToken(deps, token);
  if (r.error !== undefined) return { ok: false, error: r.error };
  const b = settings();
  const slot = { start: r.visit.start, arrivalEnd: r.visit.arrivalEnd };
  return {
    ok: true,
    status: r.visit.start <= deps.now() ? "past" : "booked",
    day: formatDay(r.visit.date),
    window: formatWindow(slot, b.timeZone),
    services: serviceLabels(r.visit.services),
  };
}

/** Removes a visit from the calendar and tells the other side. */
async function removeVisit(
  deps: Deps,
  visit: VisitRecord,
  by: "customer" | "owner",
): Promise<boolean> {
  const b = settings();
  await deps.store.removeEntry(visit.date, visit.id);
  await deps.store.deleteVisit(visit.id);
  const when = `${formatDay(visit.date)}, ${formatWindow(visit, b.timeZone)}`;
  if (by === "customer") {
    await deps.notify({
      to: "owner",
      subject: `Quote visit cancelled: ${when}, ${visit.city}`,
      text: [
        "The customer cancelled this free quote visit online. The time is open again on your calendar.",
        "",
        `When:   ${when}`,
        `Name:   ${visit.name}`,
        `Phone:  ${visit.phone}`,
        `Where:  ${addressOf(visit)}`,
        "",
        "Open the attached file to take it off your phone's calendar.",
      ].join("\n"),
      ics: {
        filename: "cancelled-visit.ics",
        content: visitIcs(visit, true, deps.now(), "CANCEL"),
      },
    });
    return false;
  }
  if (!visit.email) return false;
  const verb = business.phone.texts ? "call or text" : "call";
  return deps.notify({
    to: visit.email,
    subject: `Your ${business.name} quote visit on ${formatDay(visit.date)} is cancelled`,
    text: [
      `Hi ${visit.name},`,
      "",
      `We had to cancel your free quote visit on ${when}. Sorry about that.`,
      `Please ${verb} ${business.phone.display}, or book a new time at ${absoluteUrl("/quote")}.`,
      "",
      business.name,
    ].join("\n"),
    ics: {
      filename: "cancelled-visit.ics",
      content: visitIcs(visit, false, deps.now(), "CANCEL"),
    },
  });
}

/** Cancels from the customer's link, any time before the arrival window starts. */
export async function cancelByToken(
  deps: Deps,
  token: string,
): Promise<
  { ok: true } | { ok: false; error: "bad_token" | "not_found" | "too_late" }
> {
  const r = await loadByToken(deps, token);
  if (r.error !== undefined) return { ok: false, error: r.error };
  if (!(r.visit.start > deps.now())) return { ok: false, error: "too_late" };
  await removeVisit(deps, r.visit, "customer");
  return { ok: true };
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
  items: (OwnerVisit | OwnerBlock)[];
};

/** How far ahead the owner page lists visits and time off. */
const OWNER_DAYS_AHEAD = 400;

function blockLabel(e: DayEntry, date: string, tz: string): string {
  const day = wholeDay(date, tz);
  if (e.start <= day.start && e.end >= day.end) return "All day";
  if (e.end >= day.end)
    return `${formatClock(localParts(e.start, tz).time)} to midnight`;
  return formatWindow({ start: e.start, arrivalEnd: e.end }, tz);
}

/** Everything from today on: visits with their details, and time off. */
export async function ownerCalendar(deps: Deps): Promise<OwnerDay[]> {
  const b = settings();
  const today = localParts(deps.now(), b.timeZone).date;
  const days = await busyOn(
    deps.store,
    today,
    addDays(today, OWNER_DAYS_AHEAD),
  );
  const visitIds = Object.values(days).flatMap((d) =>
    Object.entries(d)
      .filter(([, e]) => e.kind === "visit")
      .map(([id]) => id),
  );
  const records = new Map(
    (await deps.store.getVisits(visitIds))
      .filter((v): v is VisitRecord => v !== null)
      .map((v) => [v.id, v]),
  );

  return Object.entries(days)
    .sort(([a], [z]) => a.localeCompare(z))
    .map(([date, entries]) => ({
      date,
      day: formatDay(date),
      items: Object.entries(entries)
        .sort(([, x], [, y]) => x.start - y.start)
        .map(([id, e]): OwnerVisit | OwnerBlock | null => {
          if (e.kind === "block")
            return {
              kind: "block",
              id,
              date,
              start: e.start,
              when: blockLabel(e, date, b.timeZone),
              note: e.note ?? "",
            };
          const v = records.get(id);
          if (!v) return null;
          return {
            kind: "visit",
            id,
            date,
            start: v.start,
            when: formatWindow(v, b.timeZone),
            name: v.name,
            phone: v.phone,
            email: v.email,
            address: addressOf(v),
            services: serviceLabels(v.services),
            notes: v.notes,
            bookedAt: v.createdAt,
          };
        })
        .filter((x): x is OwnerVisit | OwnerBlock => x !== null),
    }))
    .filter((d) => d.items.length > 0);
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
