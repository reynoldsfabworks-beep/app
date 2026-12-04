import type { Booking, DayOfWeek } from "@config/business";

/**
 * Quote visit scheduling with no I/O, so the browser, the server and the
 * tests all agree on open times. All instants are epoch ms.
 */

export type Interval = { start: number; end: number };

/** One arrival window someone can book. */
export type Slot = {
  /** Local date and start time, e.g. "2026-12-10T08:00". Stable across requests. */
  id: string;
  /** Local date, "2026-12-10". */
  date: string;
  /** Window start (the earliest we arrive). */
  start: number;
  /** Arrival window end. */
  arrivalEnd: number;
  /** End of the time held in the calendar: the visit plus travel time. */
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

// Building a formatter is slow (most of the cost of a slot list), so keep
// one per time zone.
const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatters.set(timeZone, f);
  }
  return f;
}

function partsIn(t: number, timeZone: string) {
  const parts = formatterFor(timeZone).formatToParts(new Date(t));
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

/** "2026-12-10" plus 6 months is "2027-06-10"; the 31st becomes the month's last day. */
export function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  first.setUTCDate(Math.min(d, last));
  return first.toISOString().slice(0, 10);
}

/** "December 2027" */
export function formatMonth(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const SLOT_ID = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/;
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
/** An end time: any TIME_RE time, or "24:00" for midnight at the end of the day. */
export const END_TIME_RE = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;

/** Minutes each visit holds in the calendar: the visit plus travel time. */
export const heldMinutes = (b: Booking) => b.visitMinutes + b.bufferMinutes;

/**
 * A job booked online instead of a quote visit: how long the work takes,
 * and the time it must be done by ("17:00"), counted from the window start.
 */
export type JobLength = { workMinutes: number; doneBy: string };

/** Minutes a job holds in the calendar: the work plus travel time. */
export const jobHeldMinutes = (b: Booking, job: JobLength) =>
  job.workMinutes + b.bufferMinutes;

/** Every window that fits the rules (notice, days, how far ahead), ignoring the calendar. */
export function candidateSlots(
  b: Booking,
  now: number,
  job?: JobLength,
): Slot[] {
  const earliest = now + b.minNoticeHours * HOUR;
  const today = localParts(now, b.timeZone).date;
  const held = job ? jobHeldMinutes(b, job) : heldMinutes(b);
  const slots: Slot[] = [];
  for (let i = 0; i <= b.maxDaysAhead; i++) {
    const date = addDays(today, i);
    const weekday = DAY_NAMES[new Date(`${date}T00:00:00Z`).getUTCDay()];
    if (!b.days.includes(weekday)) continue;
    const latest = job ? zonedTimeToUtc(date, job.doneBy, b.timeZone) : null;
    for (const time of [...b.startTimes].sort()) {
      const start = zonedTimeToUtc(date, time, b.timeZone);
      if (start < earliest) continue;
      if (latest !== null && start + job!.workMinutes * MINUTE > latest)
        continue;
      slots.push({
        id: `${date}T${time}`,
        date,
        start,
        arrivalEnd: start + b.arrivalWindowMinutes * MINUTE,
        blockEnd: start + held * MINUTE,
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
  id: string,
  job?: JobLength,
): Slot | null {
  if (!SLOT_ID.test(id)) return null;
  return candidateSlots(b, now, job).find((s) => s.id === id) ?? null;
}

/**
 * Dates a repeat plan comes back on: every `everyWeeks` weeks after
 * `firstDate`, from `from` to `to` inclusive. The first visit itself is
 * not included (it is booked like any other).
 */
export function repeatDates(
  firstDate: string,
  everyWeeks: number,
  from: string,
  to: string,
): string[] {
  const out: string[] = [];
  const step = everyWeeks * 7;
  const first = new Date(`${firstDate}T00:00:00Z`).getTime();
  const fromT = new Date(`${from}T00:00:00Z`).getTime();
  // Skip ahead to the first repeat on or after `from`.
  let k = Math.max(1, Math.ceil((fromT - first) / (step * 24 * HOUR)));
  for (let d = addDays(firstDate, k * step); d <= to && out.length < 400; ) {
    out.push(d);
    k += 1;
    d = addDays(firstDate, k * step);
  }
  return out;
}

/** Local dates from `from` to `to`, inclusive. */
export function datesBetween(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = from; d <= to && out.length < 400; d = addDays(d, 1))
    out.push(d);
  return out;
}

/** A whole local day, midnight to midnight (23 or 25 hours on clock-change days). */
export function wholeDay(date: string, timeZone: string): Interval {
  return {
    start: zonedTimeToUtc(date, "00:00", timeZone),
    end: zonedTimeToUtc(addDays(date, 1), "00:00", timeZone),
  };
}

/** A local time range on one day, e.g. 09:00 to 13:30. "24:00" ends at midnight. */
export function timeRange(
  date: string,
  from: string,
  to: string,
  timeZone: string,
): Interval {
  return {
    start: zonedTimeToUtc(date, from, timeZone),
    end:
      to === "24:00"
        ? zonedTimeToUtc(addDays(date, 1), "00:00", timeZone)
        : zonedTimeToUtc(date, to, timeZone),
  };
}

/** "8 am", "12:30 pm" */
export function formatClock(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? `:${pad(m)}` : ""} ${h < 12 ? "am" : "pm"}`;
}

/** "8 to 10 am", "11 am to 1 pm", "10 pm to midnight" */
export function formatWindow(
  slot: Pick<Slot, "start" | "arrivalEnd">,
  timeZone: string,
): string {
  const from = localParts(slot.start, timeZone).time;
  const to = localParts(slot.arrivalEnd, timeZone).time;
  const a = formatClock(from);
  if (to === "00:00") return `${a} to midnight`;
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

/** Folds a long .ics line at 75 characters, as the format asks. */
const fold = (line: string) =>
  line.length <= 75
    ? line
    : (line.match(/.{1,74}/g) ?? [line])
        .map((part, i) => (i === 0 ? part : ` ${part}`))
        .join("\r\n");

/**
 * A one-event .ics file. PUBLISH adds the visit to a calendar; CANCEL (same
 * uid, higher sequence) removes it again in calendars that support it.
 */
export function buildIcs(e: {
  uid: string;
  start: number;
  end: number;
  summary: string;
  location: string;
  description: string;
  now?: number;
  method?: "PUBLISH" | "CANCEL";
  sequence?: number;
}): string {
  const cancel = e.method === "CANCEL";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gutter Guys//Quote visits//EN",
    "CALSCALE:GREGORIAN",
    `METHOD:${cancel ? "CANCEL" : "PUBLISH"}`,
    "BEGIN:VEVENT",
    `UID:${e.uid}`,
    `SEQUENCE:${e.sequence ?? (cancel ? 1 : 0)}`,
    `STATUS:${cancel ? "CANCELLED" : "CONFIRMED"}`,
    `DTSTAMP:${icsTime(e.now ?? Date.now())}`,
    `DTSTART:${icsTime(e.start)}`,
    `DTEND:${icsTime(e.end)}`,
    `SUMMARY:${icsText(e.summary)}`,
    `LOCATION:${icsText(e.location)}`,
    `DESCRIPTION:${icsText(e.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
