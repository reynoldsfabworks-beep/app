import { business, type Booking } from "@config/business";
import {
  bookingPrice,
  candidateSlots,
  findSlot,
  formatDay,
  formatWindow,
  jobMinutes,
  openSlots,
  type BookingPrice,
  type Slot,
} from "./booking";
import type { BookingData } from "./bookingSchema";
import {
  emailConfig,
  isEmailConfigured,
  ownerAddresses,
  sendEmail,
} from "./email";
import type { Stories } from "./estimate";
import * as google from "./googleCalendar";
import type { CalendarConfig } from "./googleCalendar";
import { absoluteUrl } from "./site";

/**
 * Booking steps on the server. The calendar and email calls come in as
 * `deps`, so tests can run the whole flow without Google or Resend.
 */

export type Deps = {
  cal: CalendarConfig;
  busyTimes: typeof google.busyTimes;
  insertEvent: typeof google.insertEvent;
  bookingsBetween: typeof google.bookingsBetween;
  getEvent: typeof google.getEvent;
  deleteEvent: typeof google.deleteEvent;
  newEventId: typeof google.newEventId;
  /** Sends email to the owner and, when possible, the customer. Never throws. */
  notify: (m: {
    to: "owner" | string;
    subject: string;
    text: string;
    replyTo?: string;
  }) => Promise<boolean>;
  now: () => number;
};

export function defaultDeps(cal: CalendarConfig): Deps {
  const email = emailConfig();
  return {
    cal,
    busyTimes: google.busyTimes,
    insertEvent: google.insertEvent,
    bookingsBetween: google.bookingsBetween,
    getEvent: google.getEvent,
    deleteEvent: google.deleteEvent,
    newEventId: google.newEventId,
    now: () => Date.now(),
    notify: async (m) => {
      if (!isEmailConfigured(email)) return false;
      try {
        await sendEmail(email, {
          to: m.to === "owner" ? ownerAddresses(email) : [m.to],
          subject: m.subject,
          text: m.text,
          replyTo: m.replyTo,
        });
        return true;
      } catch (err) {
        // No addresses or names in logs.
        console.error(
          `[booking] ${m.to === "owner" ? "Owner" : "Customer"} email failed:`,
          err instanceof Error ? err.message : "unknown error",
        );
        return false;
      }
    },
  };
}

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

/** Open arrival windows for a home of this size. */
export async function listOpenSlots(
  deps: Deps,
  home: { sqft: number; stories: Stories },
): Promise<PublicSlot[]> {
  const b = settings();
  const minutes = jobMinutes(b, home.sqft, home.stories);
  const all = candidateSlots(b, deps.now(), minutes);
  if (all.length === 0) return [];
  const busy = await deps.busyTimes(
    deps.cal,
    all[0].start,
    Math.max(...all.map((s) => s.blockEnd)),
  );
  return openSlots(all, busy).map((s) => toPublic(s, b.timeZone));
}

export type BookingResult =
  | {
      ok: true;
      token: string;
      slot: PublicSlot;
      price: number;
      address: string;
      emailed: boolean;
      ics: { uid: string; start: number; end: number };
    }
  | { ok: false; error: "bad_price" | "slot_gone" | "slot_taken" };

const money = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n % 1 === 0 ? 0 : 2,
  });

export function priceLines(price: BookingPrice): string[] {
  return price.lines.map((l) => `  ${l.label}: ${money(l.range[0])}`);
}

/** Books a window: checks it is still open, adds it to the calendar, sends emails. */
export async function createBooking(
  deps: Deps,
  d: BookingData,
): Promise<BookingResult> {
  const b = settings();
  const price = bookingPrice(business.pricing, d);
  if (!price) return { ok: false, error: "bad_price" };
  const minutes = jobMinutes(b, d.sqft, d.stories);
  const slot = findSlot(b, deps.now(), minutes, d.slot);
  if (!slot) return { ok: false, error: "slot_gone" };

  const busy = await deps.busyTimes(deps.cal, slot.start, slot.blockEnd);
  if (openSlots([slot], busy).length === 0)
    return { ok: false, error: "slot_taken" };

  const pub = toPublic(slot, b.timeZone);
  const address = `${d.street}, ${d.city}, ${business.state} ${d.zip}`;
  const bookedAt = new Date(deps.now()).toISOString();
  const id = deps.newEventId();
  const details = [
    `Booked online on the ${business.name} website.`,
    "",
    `Arrival window: ${pub.day}, ${pub.window}`,
    `Price: ${money(price.total)} (${d.sqft.toLocaleString("en-US")} sq ft, ${d.stories} ${d.stories === 1 ? "story" : "stories"})`,
    ...priceLines(price),
    "",
    `Name:    ${d.name}`,
    `Phone:   ${d.phone}`,
    `Email:   ${d.email}`,
    `Address: ${address}`,
    `Notes:   ${d.notes || "(none)"}`,
    "",
    `Consent: agreed to the booking terms and to be contacted about this booking (${bookedAt})`,
  ].join("\n");

  const created = await deps.insertEvent(deps.cal, {
    id,
    summary: `Gutter cleaning: ${d.name}, ${d.city}`,
    location: address,
    description: details,
    start: slot.start,
    end: slot.blockEnd,
    timeZone: b.timeZone,
    properties: {
      ggBooking: "1",
      slot: slot.id,
      day: pub.day,
      window: pub.window,
      price: String(price.total),
      service: "Gutter cleaning",
    },
  });

  // Two people can pass the busy check at the same moment. The earlier
  // booking keeps the window; the later one is removed again.
  const rivals = (
    await deps.bookingsBetween(deps.cal, slot.start, slot.blockEnd)
  ).filter(
    (e) =>
      e.id !== id &&
      ((e.created ?? "") < (created.created ?? "") ||
        ((e.created ?? "") === (created.created ?? "") && e.id < id)),
  );
  if (rivals.length > 0) {
    await deps.deleteEvent(deps.cal, id);
    return { ok: false, error: "slot_taken" };
  }

  const token = google.bookingToken(deps.cal, id);
  const manageUrl = absoluteUrl(`/book/manage#${token}`);

  await deps.notify({
    to: "owner",
    subject: `New booking: ${pub.day}, ${pub.window}, ${d.city}`,
    text: `${details}\n\nIt is in your Google Calendar. If you need to move it, call or text the customer.`,
    replyTo: d.email,
  });
  const emailed = await deps.notify({
    to: d.email,
    subject: `Your ${business.name} booking: ${pub.day}, ${pub.window}`,
    text: [
      `Hi ${d.name},`,
      "",
      `You are booked for a gutter cleaning with ${business.name}.`,
      "",
      `When:    ${pub.day}, arrival window ${pub.window}`,
      `Where:   ${address}`,
      `Price:   ${money(price.total)}. Nothing is paid when you book.`,
      "",
      "The price is for the home size you entered. If the home turns out to be much bigger, we will tell you the new price before we start, and you can cancel at no charge.",
      "",
      `To cancel, use this link: ${manageUrl}`,
      `To change the time, call or text ${business.phone.display}.`,
      "",
      business.name,
    ].join("\n"),
    replyTo: undefined,
  });

  return {
    ok: true,
    token,
    slot: pub,
    price: price.total,
    address,
    emailed,
    ics: { uid: `${id}@gutter-guys`, start: slot.start, end: slot.arrivalEnd },
  };
}

export type ManageResult =
  | {
      ok: true;
      status: "booked" | "past";
      day: string;
      window: string;
      price: string;
      service: string;
    }
  | { ok: false; error: "bad_token" | "not_found" | "cancelled" | "too_late" };

async function loadBooking(deps: Deps, token: string) {
  const id = google.readBookingToken(deps.cal, token);
  if (!id) return { error: "bad_token" as const };
  const event = await deps.getEvent(deps.cal, id);
  const props = event?.extendedProperties?.private;
  if (!event || props?.ggBooking !== "1")
    return { error: "not_found" as const };
  if (event.status === "cancelled") return { error: "cancelled" as const };
  return { id, event, props };
}

/** What the cancel page shows. No names, phone numbers or addresses. */
export async function viewBooking(
  deps: Deps,
  token: string,
): Promise<ManageResult> {
  const r = await loadBooking(deps, token);
  if (r.error !== undefined) return { ok: false, error: r.error };
  const start = Date.parse(r.event.start?.dateTime ?? "");
  return {
    ok: true,
    status: start <= deps.now() ? "past" : "booked",
    day: r.props.day ?? "",
    window: r.props.window ?? "",
    price: r.props.price ? money(Number(r.props.price)) : "",
    service: r.props.service ?? "Gutter cleaning",
  };
}

/** Cancels from the customer's link, any time before the window starts. */
export async function cancelBooking(
  deps: Deps,
  token: string,
): Promise<
  | { ok: true }
  | { ok: false; error: "bad_token" | "not_found" | "cancelled" | "too_late" }
> {
  const r = await loadBooking(deps, token);
  if (r.error !== undefined) return { ok: false, error: r.error };
  const start = Date.parse(r.event.start?.dateTime ?? "");
  if (!(start > deps.now())) return { ok: false, error: "too_late" };
  await deps.deleteEvent(deps.cal, r.id);
  await deps.notify({
    to: "owner",
    subject: `Booking cancelled: ${r.props.day}, ${r.props.window}`,
    text: `The customer cancelled online.\n\n${r.event.summary ?? "Gutter cleaning"}\n${r.props.day}, ${r.props.window}\n\nIt has been removed from your Google Calendar.`,
  });
  return { ok: true };
}
