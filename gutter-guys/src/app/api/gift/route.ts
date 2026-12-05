import { connection } from "next/server";
import {
  clientIp,
  ipKey,
  json,
  ownerDeps,
  sameOrigin,
  storeFailure,
} from "@/lib/bookingApi";
import { lookupGift } from "@/lib/gifts";

/**
 * POST /api/gift { code }: a gift certificate's amount, balance, names and
 * message, for its own page. The code comes in the body, never the URL, so
 * it stays out of logs. Never returns the buyer's phone.
 */
export async function POST(request: Request) {
  await connection();
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);
  const deps = ownerDeps();
  if (deps instanceof Response) return deps;

  let body: { code?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }

  try {
    // 20 lookups per visitor in 10 minutes: plenty to view one, too few to guess.
    const ip = ipKey(deps.linkSecret, clientIp(request));
    if ((await deps.store.hit(`gift:${ip}`, 600)) > 20)
      return json({ ok: false, error: "rate_limited" }, 429, {
        "Retry-After": "600",
      });
    const gift = await lookupGift(deps.store, String(body.code ?? ""));
    return gift
      ? json({ ok: true, gift })
      : json({ ok: false, error: "not_found" }, 404);
  } catch (err) {
    return storeFailure("Gift certificate lookup", err);
  }
}
