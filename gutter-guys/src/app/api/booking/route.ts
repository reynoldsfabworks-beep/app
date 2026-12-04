import { connection } from "next/server";
import { bookingDeps, calendarFailure, clientIp, json } from "@/lib/bookingApi";
import { createBooking } from "@/lib/bookingServer";
import { bookingSchema } from "@/lib/bookingSchema";
import { createRateLimiter } from "@/lib/rateLimit";

const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

/** POST /api/booking (JSON): books an arrival window. */
export async function POST(request: Request) {
  await connection();
  const rate = limiter(clientIp(request));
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
  const parsed = bookingSchema.safeParse(raw);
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

  // Honeypot filled: answer like a failure that reveals nothing, book nothing.
  if (parsed.data.company) return json({ ok: false, error: "slot_taken" }, 409);

  try {
    const result = await createBooking(deps, parsed.data);
    if (!result.ok)
      return json(result, result.error === "bad_price" ? 400 : 409);
    return json(result);
  } catch (err) {
    return calendarFailure("Booking", err);
  }
}
