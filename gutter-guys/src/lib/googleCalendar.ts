import {
  createHash,
  createHmac,
  createSign,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import type { Interval } from "./booking";

/**
 * A tiny Google Calendar client for bookings, server only. It signs in as a
 * Google Cloud service account that the owner has shared their calendar
 * with ("Make changes to events"). No SDK: just Node's crypto and fetch.
 * See docs/BOOKING_SETUP.md.
 */

export type CalendarConfig = {
  calendarId: string;
  clientEmail: string;
  privateKey: string;
  /** Signs the cancel links in booking confirmations. */
  linkSecret: string;
};

export function calendarConfig(
  env: Record<string, string | undefined> = process.env,
): CalendarConfig | null {
  const calendarId = env.GOOGLE_CALENDAR_ID?.trim();
  const clientEmail = env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const rawKey = env.GOOGLE_PRIVATE_KEY?.trim();
  if (!calendarId || !clientEmail || !rawKey) return null;
  // Vercel stores the key on one line with literal "\n"; undo that, and any
  // quotes copied from the JSON file.
  const privateKey = rawKey.replace(/^"|"$/g, "").replace(/\\n/g, "\n");
  const linkSecret =
    env.BOOKING_LINK_SECRET?.trim() ||
    createHash("sha256")
      .update(`gutter-guys-booking-links:${privateKey}`)
      .digest("hex");
  return { calendarId, clientEmail, privateKey, linkSecret };
}

const API = "https://www.googleapis.com/calendar/v3";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE =
  "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.freebusy";

export class CalendarError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "CalendarError";
  }
}

const b64url = (b: Buffer | string) => Buffer.from(b).toString("base64url");

/** A signed JWT for the service account token exchange (RS256). */
export function serviceAccountJwt(
  c: Pick<CalendarConfig, "clientEmail" | "privateKey">,
  now: number = Date.now(),
): string {
  const iat = Math.floor(now / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({
      iss: c.clientEmail,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat,
      exp: iat + 3600,
    }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  return `${header}.${claims}.${signer.sign(c.privateKey).toString("base64url")}`;
}

let cachedToken: { key: string; token: string; expires: number } | null = null;

async function accessToken(c: CalendarConfig): Promise<string> {
  const now = Date.now();
  if (
    cachedToken &&
    cachedToken.key === c.clientEmail &&
    cachedToken.expires > now + 60_000
  )
    return cachedToken.token;
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: serviceAccountJwt(c, now),
    }),
    cache: "no-store",
  });
  const body = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!res.ok || !body.access_token)
    throw new CalendarError("Google sign-in failed", res.status || 500);
  cachedToken = {
    key: c.clientEmail,
    token: body.access_token,
    expires: now + (body.expires_in ?? 3600) * 1000,
  };
  return body.access_token;
}

async function call<T>(
  c: CalendarConfig,
  path: string,
  init: {
    method?: string;
    body?: unknown;
    query?: Record<string, string>;
  } = {},
): Promise<T> {
  const url = new URL(`${API}${path}`);
  for (const [k, v] of Object.entries(init.query ?? {}))
    url.searchParams.set(k, v);
  const res = await fetch(url, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${await accessToken(c)}`,
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  if (res.status === 204) return undefined as T;
  if (!res.ok) {
    // Google's error text can echo request data, so only the status is kept.
    throw new CalendarError(`Calendar request failed`, res.status);
  }
  return (await res.json()) as T;
}

const calPath = (c: CalendarConfig) =>
  `/calendars/${encodeURIComponent(c.calendarId)}`;

/** Busy times in the owner's calendar between two instants. */
export async function busyTimes(
  c: CalendarConfig,
  from: number,
  to: number,
): Promise<Interval[]> {
  const body = await call<{
    calendars?: Record<
      string,
      { busy?: { start: string; end: string }[]; errors?: unknown[] }
    >;
  }>(c, "/freeBusy", {
    method: "POST",
    body: {
      timeMin: new Date(from).toISOString(),
      timeMax: new Date(to).toISOString(),
      items: [{ id: c.calendarId }],
    },
  });
  const cal = body.calendars?.[c.calendarId];
  if (!cal || cal.errors?.length)
    throw new CalendarError(
      "Calendar not shared with the service account",
      403,
    );
  return (cal.busy ?? []).map((b) => ({
    start: Date.parse(b.start),
    end: Date.parse(b.end),
  }));
}

export type BookingEvent = {
  id: string;
  status?: string;
  summary?: string;
  created?: string;
  start?: { dateTime?: string };
  end?: { dateTime?: string };
  extendedProperties?: { private?: Record<string, string> };
};

/** Google event ids use base32hex (0-9, a-v). 130 random bits. */
export function newEventId(): string {
  const alphabet = "0123456789abcdefghijklmnopqrstuv";
  const bytes = randomBytes(26);
  let id = "gg";
  for (const b of bytes) id += alphabet[b % 32];
  return id;
}

export async function insertEvent(
  c: CalendarConfig,
  event: {
    id: string;
    summary: string;
    location: string;
    description: string;
    start: number;
    end: number;
    timeZone: string;
    properties: Record<string, string>;
  },
): Promise<BookingEvent> {
  return call<BookingEvent>(c, `${calPath(c)}/events`, {
    method: "POST",
    body: {
      id: event.id,
      summary: event.summary,
      location: event.location,
      description: event.description,
      start: {
        dateTime: new Date(event.start).toISOString(),
        timeZone: event.timeZone,
      },
      end: {
        dateTime: new Date(event.end).toISOString(),
        timeZone: event.timeZone,
      },
      transparency: "opaque",
      extendedProperties: { private: event.properties },
    },
  });
}

/** Other website bookings that overlap a time, to catch two people booking the same window at once. */
export async function bookingsBetween(
  c: CalendarConfig,
  from: number,
  to: number,
): Promise<BookingEvent[]> {
  const body = await call<{ items?: BookingEvent[] }>(
    c,
    `${calPath(c)}/events`,
    {
      query: {
        timeMin: new Date(from).toISOString(),
        timeMax: new Date(to).toISOString(),
        singleEvents: "true",
        privateExtendedProperty: "ggBooking=1",
        maxResults: "50",
      },
    },
  );
  return (body.items ?? []).filter((e) => e.status !== "cancelled");
}

export async function getEvent(
  c: CalendarConfig,
  id: string,
): Promise<BookingEvent | null> {
  try {
    return await call<BookingEvent>(c, `${calPath(c)}/events/${id}`);
  } catch (err) {
    if (
      err instanceof CalendarError &&
      (err.status === 404 || err.status === 410)
    )
      return null;
    throw err;
  }
}

export async function deleteEvent(
  c: CalendarConfig,
  id: string,
): Promise<void> {
  try {
    await call<void>(c, `${calPath(c)}/events/${id}`, { method: "DELETE" });
  } catch (err) {
    if (
      err instanceof CalendarError &&
      (err.status === 404 || err.status === 410)
    )
      return;
    throw err;
  }
}

/** "eventId.signature" for the cancel link. Holds no personal data. */
export function bookingToken(
  c: Pick<CalendarConfig, "linkSecret">,
  id: string,
): string {
  const sig = createHmac("sha256", c.linkSecret).update(id).digest("base64url");
  return `${id}.${sig.slice(0, 32)}`;
}

/** The event id from a cancel-link token, or null if it was not signed by us. */
export function readBookingToken(
  c: Pick<CalendarConfig, "linkSecret">,
  token: string,
): string | null {
  const m = /^(gg[0-9a-v]{26})\.([A-Za-z0-9_-]{32})$/.exec(token.trim());
  if (!m) return null;
  const expected = Buffer.from(bookingToken(c, m[1]).split(".")[1]);
  const given = Buffer.from(m[2]);
  return expected.length === given.length && timingSafeEqual(expected, given)
    ? m[1]
    : null;
}
