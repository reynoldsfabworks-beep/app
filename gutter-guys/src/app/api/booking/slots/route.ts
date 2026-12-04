import { connection } from "next/server";
import { bookingDeps, clientIp, json, storeFailure } from "@/lib/bookingApi";
import { createRateLimiter } from "@/lib/rateLimit";
import { jobsDoneBy } from "@config/offers";
import { listOpenSlots } from "@/lib/visits";

const limiter = createRateLimiter({ limit: 60, windowMs: 10 * 60 * 1000 });

/**
 * GET /api/booking/slots : open arrival windows for a free quote visit.
 * ?minutes=N (15 to 600, in steps of 15): windows that fit a job that long.
 * ?zip=NNNNN: marks days we already work in that ZIP code as `nearby`.
 */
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

  const raw = new URL(request.url).searchParams.get("minutes");
  let job: { workMinutes: number; doneBy: string } | undefined;
  if (raw !== null) {
    const minutes = Number(raw);
    if (
      !Number.isInteger(minutes) ||
      minutes < 15 ||
      minutes > 600 ||
      minutes % 15 !== 0
    )
      return json({ ok: false, error: "invalid" }, 400);
    job = { workMinutes: minutes, doneBy: jobsDoneBy };
  }

  const zip = new URL(request.url).searchParams.get("zip") ?? "";
  if (zip && !/^\d{5}$/.test(zip))
    return json({ ok: false, error: "invalid" }, 400);

  try {
    return json({
      ok: true,
      slots: await listOpenSlots(deps, job, zip || undefined),
    });
  } catch (err) {
    return storeFailure("Loading open times", err);
  }
}
