import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Owner sign-in for /admin: one password (ADMIN_PASSWORD in Vercel), then a
 * signed cookie that only the owner API receives. Changing the password
 * signs out every device.
 */

export const SESSION_COOKIE = "gg_owner";
export const SESSION_DAYS = 30;

const sha256 = (s: string) => createHash("sha256").update(s).digest();

/** Compares in constant time, so the answer's speed gives nothing away. */
export function passwordMatches(input: string, password: string): boolean {
  return timingSafeEqual(sha256(input), sha256(password));
}

/** Key that signs sessions, from the password and the database token. */
export const sessionKey = (password: string, storeToken: string) =>
  sha256(`gg-owner-session|${password}|${storeToken}`).toString("hex");

const sign = (key: string, exp: number) =>
  createHmac("sha256", key).update(`owner:${exp}`).digest("base64url");

export function newSession(key: string, now: number): string {
  const exp = now + SESSION_DAYS * 86_400_000;
  return `${exp}.${sign(key, exp)}`;
}

export function validSession(
  key: string,
  value: string | undefined,
  now: number,
): boolean {
  const m = /^(\d{13})\.([A-Za-z0-9_-]{43})$/.exec(value ?? "");
  if (!m) return false;
  const exp = Number(m[1]);
  if (!(exp > now)) return false;
  const want = Buffer.from(sign(key, exp));
  const got = Buffer.from(m[2]);
  return want.length === got.length && timingSafeEqual(want, got);
}

/** Reads one cookie from a Cookie header. */
export function readCookie(
  header: string | null,
  name: string,
): string | undefined {
  for (const part of (header ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return undefined;
}

/** Set-Cookie value: HttpOnly, sent only to the owner API, same site only. */
export function sessionCookie(value: string, secure: boolean): string {
  const maxAge = value ? SESSION_DAYS * 86_400 : 0;
  return [
    `${SESSION_COOKIE}=${value}`,
    "Path=/api/admin",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${maxAge}`,
    ...(secure ? ["Secure"] : []),
  ].join("; ");
}

/** Link signing secret: BOOKING_LINK_SECRET, or one made from the database token. */
export function linkSecret(
  env: Record<string, string | undefined>,
  storeToken: string,
): string {
  const own = env.BOOKING_LINK_SECRET?.trim();
  return own && own.length >= 16
    ? own
    : sha256(`gg-links|${storeToken}`).toString("hex");
}
