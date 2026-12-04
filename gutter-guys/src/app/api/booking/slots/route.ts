import { connection } from "next/server";
import { bookingDeps, calendarFailure, clientIp, json } from "@/lib/bookingApi";
import { listOpenSlots } from "@/lib/bookingServer";
import { homeSchema } from "@/lib/bookingSchema";
import { createRateLimiter } from "@/lib/rateLimit";

const limiter = createRateLimiter({ limit: 60, windowMs: 10 * 60 * 1000 });

/** GET /api/booking/slots?sqft=1800&stories=2 : open arrival windows. */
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

  const params = new URL(request.url).searchParams;
  const home = homeSchema.safeParse({
    sqft: Number(params.get("sqft")),
    stories: Number(params.get("stories")),
    addOns: {},
  });
  if (!home.success) return json({ ok: false, error: "invalid" }, 400);

  try {
    const slots = await listOpenSlots(deps, home.data);
    return json({ ok: true, slots });
  } catch (err) {
    return calendarFailure("Loading open times", err);
  }
}
