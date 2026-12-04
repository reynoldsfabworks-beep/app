import { business } from "@config/business";
import { showPlaceholders } from "./site";

/**
 * Whether online booking is live. Read on the server at build time (pages)
 * and at request time (API routes). Never import this into a client
 * component: the Google settings are server-only, so the answer would differ.
 */

/** True when the three Google Calendar settings are present. */
export function calendarEnvPresent(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return Boolean(
    env.GOOGLE_CALENDAR_ID?.trim() &&
    env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() &&
    env.GOOGLE_PRIVATE_KEY?.trim(),
  );
}

/** Live: turned on in config, prices published, and the calendar connected. */
export function bookingLive(
  env: Record<string, string | undefined> = process.env,
): boolean {
  const b = business.booking;
  return Boolean(
    b?.enabled &&
    b.services.length > 0 &&
    business.pricing.published &&
    calendarEnvPresent(env),
  );
}

/**
 * "live": real bookings. "demo": a preview build before booking is live,
 * so the flow can be checked; nothing is booked. "off": hidden.
 */
export type BookingMode = "live" | "demo" | "off";

export function bookingMode(
  env: Record<string, string | undefined> = process.env,
  previews: boolean = showPlaceholders,
): BookingMode {
  if (bookingLive(env)) return "live";
  if (previews && business.booking?.enabled) return "demo";
  return "off";
}

/** True when a service can be booked online right now (or in the demo). */
export function canBookOnline(service: string | undefined): boolean {
  return Boolean(
    service &&
    bookingMode() !== "off" &&
    business.booking?.services.includes(service),
  );
}
