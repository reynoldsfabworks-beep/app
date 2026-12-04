import { connection } from "next/server";
import { bookingDeps, calendarFailure, clientIp, json } from "@/lib/bookingApi";
import { cancelBooking, viewBooking } from "@/lib/bookingServer";
import { createRateLimiter } from "@/lib/rateLimit";

const limiter = createRateLimiter({ limit: 20, windowMs: 10 * 60 * 1000 });

/**
 * POST /api/booking/manage (JSON { token, action: "view" | "cancel" }).
 * The token travels in the body, never the URL, so it stays out of logs.
 */
export async function POST(request: Request) {
  await connection();
  const rate = limiter(clientIp(request));
  if (!rate.ok)
    return json({ ok: false, error: "rate_limited" }, 429, {
      "Retry-After": String(rate.retryAfterSeconds),
    });

  const deps = bookingDeps();
  if (deps instanceof Response) return deps;

  const body = (await request.json().catch(() => ({}))) as {
    token?: unknown;
    action?: unknown;
  };
  if (typeof body.token !== "string" || body.token.length > 200)
    return json({ ok: false, error: "bad_token" }, 400);

  try {
    if (body.action === "cancel") {
      const r = await cancelBooking(deps, body.token);
      return json(r, r.ok ? 200 : r.error === "bad_token" ? 400 : 409);
    }
    const r = await viewBooking(deps, body.token);
    return json(r, r.ok ? 200 : r.error === "bad_token" ? 400 : 404);
  } catch (err) {
    return calendarFailure("Managing a booking", err);
  }
}
