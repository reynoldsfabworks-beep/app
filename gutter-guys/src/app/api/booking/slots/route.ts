import { connection } from "next/server";
import { bookingDeps, clientIp, json, storeFailure } from "@/lib/bookingApi";
import { createRateLimiter } from "@/lib/rateLimit";
import { listOpenSlots } from "@/lib/visits";

const limiter = createRateLimiter({ limit: 60, windowMs: 10 * 60 * 1000 });

/** GET /api/booking/slots : open arrival windows for a free quote visit. */
export async function GET(request: Request) {
  // Always per request: open times change as the calendar fills.
  await connection();
  const rate = limiter(clientIp(request));
  if (!rate.ok)
    return json({ ok: false, error: "rate_limited" }, 429, {
      "Retry-After": String(rate.retryAfterSeconds),
    });

  const deps = bookingDeps();
  if (deps instanceof Response) return deps;

  try {
    return json({ ok: true, slots: await listOpenSlots(deps) });
  } catch (err) {
    return storeFailure("Loading open times", err);
  }
}
