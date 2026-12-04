import { business } from "@config/business";
import { emailConfig, isEmailConfigured } from "./email";
import { showPlaceholders } from "./site";
import { storeConfig } from "./store";

/**
 * Whether online booking of quote visits is live. Read on the server at
 * build time (pages) and at request time (API routes). Never import this
 * into a client component: the settings are server-only.
 */

/** Owner passwords shorter than this are ignored, so booking stays off. */
export const MIN_PASSWORD_LENGTH = 12;

export function ownerPassword(
  env: Record<string, string | undefined> = process.env,
): string | null {
  const p = env.ADMIN_PASSWORD ?? "";
  return p.length >= MIN_PASSWORD_LENGTH ? p : null;
}

/** True when the booking database and the owner password are set. */
export function bookingEnvPresent(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return Boolean(storeConfig(env) && ownerPassword(env));
}

/**
 * Live: turned on in config, the database and owner password set, and
 * email working, so every booking reaches the owner.
 */
export function bookingLive(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return Boolean(
    business.booking?.enabled &&
    bookingEnvPresent(env) &&
    isEmailConfigured(emailConfig(env)),
  );
}

/**
 * "live": real bookings. "demo": a preview build before booking is live,
 * so the flow can be checked with sample times; nothing is saved or sent.
 * "off": the quote page shows the request form instead.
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

/** True when customers book a quote visit on the calendar (or try it in a preview). */
export function quoteVisitsOnline(): boolean {
  return bookingMode() !== "off";
}
