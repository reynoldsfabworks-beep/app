import { connection } from "next/server";
import {
  bookingDeps,
  clientIp,
  ipKey,
  json,
  sameOrigin,
  storeFailure,
} from "@/lib/bookingApi";
import { visitSchema } from "@/lib/bookingSchema";
import { createRateLimiter } from "@/lib/rateLimit";
import { bookVisit } from "@/lib/visits";

const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

/** POST /api/booking (JSON): books a free quote visit. */
export async function POST(request: Request) {
  await connection();
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);
  const ip = clientIp(request);
  const rate = limiter(ip);
  if (!rate.ok)
    return json({ ok: false, error: "rate_limited" }, 429, {
      "Retry-After": String(rate.retryAfterSeconds),
    });

  const deps = bookingDeps();
  if (deps instanceof Response) return deps;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }
  const parsed = visitSchema.safeParse(raw);
  if (!parsed.success) {
    return json(
      {
        ok: false,
        error: "invalid",
        issues: parsed.error.issues.map((i) => ({
          path: String(i.path[0] ?? ""),
          message: i.message,
        })),
      },
      400,
    );
  }

  // Honeypot filled: answer like a taken time, which reveals nothing, and save nothing.
  if (parsed.data.company) return json({ ok: false, error: "slot_taken" }, 409);

  try {
    // Across all servers: at most 10 bookings per visitor in 10 minutes.
    if ((await deps.store.hit(`book:${ipKey(deps.linkSecret, ip)}`, 600)) > 10)
      return json({ ok: false, error: "rate_limited" }, 429, {
        "Retry-After": "600",
      });
    const result = await bookVisit(deps, parsed.data);
    if (!result.ok) return json(result, result.error === "busy" ? 503 : 409);
    return json(result);
  } catch (err) {
    return storeFailure("Booking", err);
  }
}
