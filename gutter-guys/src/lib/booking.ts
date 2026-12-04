import type { Booking, DayOfWeek, Pricing } from "@config/business";
import { estimate, type EstimateLine, type Stories } from "./estimate";

/**
 * Online booking logic with no I/O, so the browser, the server and the tests
 * all agree on job length, open times and price. All instants are epoch ms.
 */

export type Interval = { start: number; end: number };

/** One arrival window someone can book. */
export type Slot = {
  /** Local date and start time, e.g. "2026-12-10T08:00". Stable across requests. */
  id: string;
  /** Local date, "2026-12-10". */
  date: string;
  /** Window start (when the job may begin). */
  start: number;
  /** Arrival window end. */
  arrivalEnd: number;
  /** End of the time held in the calendar: the job plus travel time. */
  blockEnd: number;
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY_NAMES: DayOfWeek[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const pad = (n: number) => String(n).padStart(2, "0");

function partsIn(t: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(t));
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour") % 24,
    minute: get("minute"),
    second: get("second"),
  };
}

/** Minutes the time zone is ahead of UTC at instant `t` (-480 for PST). */
export function tzOffsetMinutes(t: number, timeZone: string): number {
  const p = partsIn(t, timeZone);
  const asUtc = Date.UTC(
    p.year,
    p.month - 1,
    p.day,
    p.hour,
    p.minute,
    p.second,
  );
  return Math.round((asUtc - Math.floor(t / 1000) * 1000) / MINUTE);
}

/** The instant of a local wall-clock time ("2026-12-10", "08:00") in a time zone. */
export function zonedTimeToUtc(
  date: string,
  time: string,
  timeZone: string,
): number {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  const first = wall - tzOffsetMinutes(wall, timeZone) * MINUTE;
  const second = wall - tzOffsetMinutes(first, timeZone) * MINUTE;
  return second;
}

/** Local date ("2026-12-10"), time ("08:00") and weekday of an instant. */
export function localParts(
  t: number,
  timeZone: string,
): { date: string; time: string; weekday: DayOfWeek } {
  const p = partsIn(t, timeZone);
  const date = `${p.year}-${pad(p.month)}-${pad(p.day)}`;
  return {
    date,
    time: `${pad(p.hour)}:${pad(p.minute)}`,
    weekday: DAY_NAMES[new Date(`${date}T00:00:00Z`).getUTCDay()],
  };
}

/** Calendar arithmetic on "YYYY-MM-DD" strings. */
export function addDays(date: string, days: number): string {
  const t = new Date(`${date}T00:00:00Z`).getTime() + days * 24 * HOUR;
  return new Date(t).toISOString().slice(0, 10);
}

/** Minutes a job takes, rounded up to the next half hour. */
export function jobMinutes(b: Booking, sqft: number, stories: Stories): number {
  const raw =
    b.jobMinutes.base +
    (b.jobMinutes.per1000SqFt * sqft) / 1000 +
    b.jobMinutes.perExtraStory * (stories - 1);
  return Math.ceil(raw / 30) * 30;
}

const SLOT_ID = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/;

/** Every window that fits the rules (notice, days, latest finish), ignoring the calendar. */
export function candidateSlots(
  b: Booking,
  now: number,
  minutes: number,
): Slot[] {
  const earliest = now + b.minNoticeHours * HOUR;
  const today = localParts(now, b.timeZone).date;
  const slots: Slot[] = [];
  for (let i = 0; i <= b.maxDaysAhead; i++) {
    const date = addDays(today, i);
    const weekday = DAY_NAMES[new Date(`${date}T00:00:00Z`).getUTCDay()];
    if (!b.days.includes(weekday)) continue;
    const latest = zonedTimeToUtc(date, b.latestFinish, b.timeZone);
    for (const time of [...b.startTimes].sort()) {
      const start = zonedTimeToUtc(date, time, b.timeZone);
      if (start < earliest) continue;
      if (start + minutes * MINUTE > latest) continue;
      slots.push({
        id: `${date}T${time}`,
        date,
        start,
        arrivalEnd: start + b.arrivalWindowMinutes * MINUTE,
        blockEnd: start + (minutes + b.bufferMinutes) * MINUTE,
      });
    }
  }
  return slots;
}

const overlaps = (a: Interval, b: Interval) =>
  a.start < b.end && b.start < a.end;

/** Windows whose held time does not touch anything busy in the calendar. */
export function openSlots(slots: Slot[], busy: Interval[]): Slot[] {
  return slots.filter(
    (s) => !busy.some((x) => overlaps({ start: s.start, end: s.blockEnd }, x)),
  );
}

/** Finds a slot by id among the windows that fit the rules right now. */
export function findSlot(
  b: Booking,
  now: number,
  minutes: number,
  id: string,
): Slot | null {
  if (!SLOT_ID.test(id)) return null;
  return candidateSlots(b, now, minutes).find((s) => s.id === id) ?? null;
}

/** "8 am", "12:30 pm" */
export function formatClock(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? `:${pad(m)}` : ""} ${h < 12 ? "am" : "pm"}`;
}

/** "8 to 10 am", "11 am to 1 pm" */
export function formatWindow(slot: Slot, timeZone: string): string {
  const from = localParts(slot.start, timeZone).time;
  const to = localParts(slot.arrivalEnd, timeZone).time;
  const a = formatClock(from);
  const b = formatClock(to);
  const sameHalf =
    Number(from.slice(0, 2)) < 12 === Number(to.slice(0, 2)) < 12;
  return sameHalf ? `${a.replace(/ (am|pm)$/, "")} to ${b}` : `${a} to ${b}`;
}

/** "Thursday, December 10" */
export function formatDay(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export type BookingPrice = { total: number; lines: EstimateLine[] };

/** The fixed price for a booking: exact square feet, so one number. */
export function bookingPrice(
  pricing: Pricing,
  input: { stories: Stories; sqft: number; addOns: Record<string, number> },
): BookingPrice | null {
  const r = estimate(pricing, {
    stories: input.stories,
    size: { kind: "sqft", sqft: input.sqft },
    addOns: input.addOns,
  });
  if (!r || r.total[0] !== r.total[1]) return null;
  return { total: r.total[0], lines: r.lines };
}

/** Groups slots by local date, in order. */
export function slotsByDay<T extends { date: string }>(
  slots: T[],
): { date: string; slots: T[] }[] {
  const days = new Map<string, T[]>();
  for (const s of slots) days.set(s.date, [...(days.get(s.date) ?? []), s]);
  return [...days].map(([date, list]) => ({ date, slots: list }));
}

const icsText = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
const icsTime = (t: number) =>
  new Date(t)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

/** A one-event .ics file for the customer's own calendar (the arrival window). */
export function buildIcs(e: {
  uid: string;
  start: number;
  end: number;
  summary: string;
  location: string;
  description: string;
  now?: number;
}): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gutter Guys//Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.uid}`,
    `DTSTAMP:${icsTime(e.now ?? Date.now())}`,
    `DTSTART:${icsTime(e.start)}`,
    `DTEND:${icsTime(e.end)}`,
    `SUMMARY:${icsText(e.summary)}`,
    `LOCATION:${icsText(e.location)}`,
    `DESCRIPTION:${icsText(e.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
