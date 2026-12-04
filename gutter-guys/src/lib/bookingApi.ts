import { createHash } from "node:crypto";
import { linkSecret } from "./adminAuth";
import { bookingLive, bookingEnvPresent } from "./bookingStatus";
import {
  canEmailCustomers,
  emailConfig,
  isEmailConfigured,
  ownerAddresses,
  sendEmail,
} from "./email";
import { redisStore, storeConfig, StoreError } from "./store";
import { newId, type Deps } from "./visits";

/** Shared bits of the booking and owner API routes. */

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

/** A short, one-way stand-in for an IP address, for rate limits. Never stored raw. */
export const ipKey = (secret: string, ip: string) =>
  createHash("sha256").update(`${secret}|${ip}`).digest("hex").slice(0, 16);

const noStore = { "Cache-Control": "no-store" };

export const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  Response.json(body, { status, headers: { ...noStore, ...headers } });

function makeDeps(env: Record<string, string | undefined>): Deps | null {
  const cfg = storeConfig(env);
  if (!cfg) return null;
  const email = emailConfig(env);
  return {
    store: redisStore(cfg),
    linkSecret: linkSecret(env, cfg.token),
    now: () => Date.now(),
    newId,
    notify: async (m) => {
      if (!isEmailConfigured(email)) return false;
      // Resend's test sender reaches only the owner; customers still see
      // their confirmation and cancel link on screen.
      if (m.to !== "owner" && !canEmailCustomers(email)) return false;
      try {
        await sendEmail(email, {
          to: m.to === "owner" ? ownerAddresses(email) : [m.to],
          subject: m.subject,
          text: m.text,
          replyTo: m.replyTo,
          attachments: m.ics ? [m.ics] : undefined,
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

/** Deps when customer booking is live, otherwise a 503 response to return. */
export function bookingDeps(env = process.env): Deps | Response {
  const deps = bookingLive(env) ? makeDeps(env) : null;
  return deps ?? json({ ok: false, error: "not_live" }, 503);
}

/**
 * Deps for the owner page. It works as soon as the database and password
 * are set, even before email is, so time off can be blocked ahead of launch.
 */
export function ownerDeps(env = process.env): Deps | Response {
  const deps = bookingEnvPresent(env) ? makeDeps(env) : null;
  return deps ?? json({ ok: false, error: "not_set_up" }, 503);
}

/** Logs a database failure without personal data and returns a 502. */
export function storeFailure(where: string, err: unknown): Response {
  console.error(
    `[booking] ${where} failed:`,
    err instanceof StoreError || err instanceof Error
      ? err.message
      : "unknown error",
  );
  return json({ ok: false, error: "unavailable" }, 502);
}

/** True when a POST came from this site (or a client that sends no Origin). */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}
