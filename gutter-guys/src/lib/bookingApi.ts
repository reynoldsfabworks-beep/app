import { bookingLive } from "./bookingStatus";
import { defaultDeps, type Deps } from "./bookingServer";
import { CalendarError, calendarConfig } from "./googleCalendar";

/** Shared bits of the booking API routes. */

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

const noStore = { "Cache-Control": "no-store" };

export const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  Response.json(body, { status, headers: { ...noStore, ...headers } });

/** Deps when booking is live, otherwise a 503 response to return. */
export function bookingDeps(): Deps | Response {
  const cal = calendarConfig();
  if (!bookingLive() || !cal)
    return json({ ok: false, error: "not_live" }, 503);
  return defaultDeps(cal);
}

/** Logs a calendar failure without personal data and returns a 502. */
export function calendarFailure(where: string, err: unknown): Response {
  console.error(
    `[booking] ${where} failed:`,
    err instanceof CalendarError
      ? `${err.message} (${err.status})`
      : err instanceof Error
        ? err.message
        : "unknown error",
  );
  return json({ ok: false, error: "calendar_unavailable" }, 502);
}
