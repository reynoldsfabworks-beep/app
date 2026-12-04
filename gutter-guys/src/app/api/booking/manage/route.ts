import { connection } from "next/server";
import {
  bookingDeps,
  clientIp,
  json,
  sameOrigin,
  storeFailure,
} from "@/lib/bookingApi";
import { createRateLimiter } from "@/lib/rateLimit";
import { cancelByToken, viewVisit } from "@/lib/visits";

const limiter = createRateLimiter({ limit: 20, windowMs: 10 * 60 * 1000 });

/**
 * POST /api/booking/manage { token, action: "view" | "cancel" }
 * The token comes from the link fragment, so it never reaches server logs.
 */
export async function POST(request: Request) {
  await connection();
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);
  const rate = limiter(clientIp(request));
  if (!rate.ok)
    return json({ ok: false, error: "rate_limited" }, 429, {
      "Retry-After": String(rate.retryAfterSeconds),
    });

  const deps = bookingDeps();
  if (deps instanceof Response) return deps;

  let body: { token?: unknown; action?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }
  const token = typeof body.token === "string" ? body.token.slice(0, 200) : "";

  try {
    if (body.action === "cancel") {
      const r = await cancelByToken(deps, token);
      return json(r, r.ok ? 200 : r.error === "too_late" ? 409 : 404);
    }
    const r = await viewVisit(deps, token);
    return json(r, r.ok ? 200 : 404);
  } catch (err) {
    return storeFailure(
      body.action === "cancel" ? "Cancelling" : "Loading a visit",
      err,
    );
  }
}
