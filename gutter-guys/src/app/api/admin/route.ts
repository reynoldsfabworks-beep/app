import { revalidateTag } from "next/cache";
import { connection } from "next/server";
import {
  SESSION_COOKIE,
  newSession,
  passwordMatches,
  readCookie,
  sessionCookie,
  sessionKey,
  validSession,
} from "@/lib/adminAuth";
import {
  clientIp,
  ipKey,
  json,
  ownerDeps,
  sameOrigin,
  storeFailure,
} from "@/lib/bookingApi";
import { blockSchema } from "@/lib/bookingSchema";
import {
  addGift,
  giftSchema,
  ownerGifts,
  removeGift,
  spendGift,
} from "@/lib/gifts";
import { ownerPassword } from "@/lib/bookingStatus";
import {
  memberSchema,
  ownerAddMember,
  ownerMemberPaid,
  ownerMembers,
  ownerMemberUndoPaid,
  ownerRemoveMember,
  ownerStopMember,
} from "@/lib/members";
import {
  REVIEWS_TAG,
  addReview,
  ownerReviews,
  removeReview,
  reviewSchema,
} from "@/lib/reviews";
import {
  PROMOS_TAG,
  addPromo,
  ownerPromos,
  promoSchema,
  removePromo,
} from "@/lib/promos";
import { storeConfig } from "@/lib/store";
import { ownerUseCredit } from "@/lib/referrals";
import {
  addTimeOff,
  ownerAddReminder,
  ownerCalendar,
  ownerCancel,
  ownerReminderDone,
  ownerStopPlan,
  removeTimeOff,
} from "@/lib/visits";

/**
 * POST /api/admin { action, ... }: the owner page's only endpoint.
 *   login   { password }          -> sets the session cookie
 *   logout                        -> clears it
 *   list                          -> upcoming visits, jobs and time off,
 *                                    recent jobs and repeat plans
 *   stopPlan { id }               -> stops a repeat plan
 *   cancel  { id }                -> cancels a visit
 *   block   { from, to?, allDay, start?, end?, note? }
 *   unblock { date, id }
 *   reviews                       -> every review the owner added
 *   addReview    { author, city?, rating, body, date, source, confirm }
 *   removeReview { id }
 *   promos                        -> every promotion the owner added
 *   addPromo   { headline, body?, link, starts, ends, place, confirm,
 *                offKind?, offAmount?, offOffer? }
 *   removePromo { id }
 *   gifts                         -> every gift certificate
 *   addGift    { amount, to, from, message?, buyerPhone, paid }
 *   useGift    { code, amount, date }
 *   removeGift { code }
 *   members                       -> every home care member
 *   addMember  { name, phone, email?, street, city, zip, sqft, stories,
 *                visits: [{ date, time }], agreed, notes? }
 *   memberPaid { id, amount, date, how }
 *   memberUndoPaid { id }         -> takes off the last payment
 *   stopMember { id, owed }
 *   removeMember { id }
 */
export async function POST(request: Request) {
  await connection();
  // The cookie is SameSite=Strict; this also refuses posts from other sites.
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);

  const deps = ownerDeps();
  if (deps instanceof Response) return deps;
  const password = ownerPassword()!;
  const key = sessionKey(password, storeConfig()!.token);
  const secure = new URL(request.url).protocol === "https:";

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }

  try {
    if (body.action === "login") {
      const ip = ipKey(deps.linkSecret, clientIp(request));
      // Slow down guessing: 8 tries per visitor and 40 overall per 15 minutes.
      const mine = await deps.store.hit(`login:${ip}`, 900);
      const all = await deps.store.hit("login:all", 900);
      if (mine > 8 || all > 40)
        return json({ ok: false, error: "rate_limited" }, 429, {
          "Retry-After": "900",
        });
      const input =
        typeof body.password === "string" ? body.password.slice(0, 200) : "";
      if (!passwordMatches(input, password))
        return json({ ok: false, error: "wrong_password" }, 401);
      return json({ ok: true }, 200, {
        "Set-Cookie": sessionCookie(newSession(key, deps.now()), secure),
      });
    }

    if (body.action === "logout")
      return json({ ok: true }, 200, {
        "Set-Cookie": sessionCookie("", secure),
      });

    const session = readCookie(request.headers.get("cookie"), SESSION_COOKIE);
    if (!validSession(key, session, deps.now()))
      return json({ ok: false, error: "signed_out" }, 401);

    switch (body.action) {
      case "list":
        return json({ ok: true, ...(await ownerCalendar(deps)) });
      case "addReminder": {
        const r = await ownerAddReminder(deps, body);
        return json(r, r.ok ? 200 : 400);
      }
      case "useCredit": {
        const r = await ownerUseCredit(deps.store, String(body.code ?? ""));
        return json(r, r.ok ? 200 : 404);
      }
      case "reminderDone": {
        const r = await ownerReminderDone(deps, String(body.id ?? ""));
        return json(r, r.ok ? 200 : 404);
      }
      case "stopPlan": {
        const r = await ownerStopPlan(deps, String(body.id ?? ""));
        return json(r, r.ok ? 200 : 404);
      }
      case "cancel": {
        const r = await ownerCancel(deps, String(body.id ?? ""));
        return json(r, r.ok ? 200 : 404);
      }
      case "block": {
        const parsed = blockSchema.safeParse(body);
        if (!parsed.success)
          return json(
            {
              ok: false,
              error: "invalid",
              message: parsed.error.issues[0]?.message,
            },
            400,
          );
        const r = await addTimeOff(deps, parsed.data);
        return json(r, r.ok ? 200 : 400);
      }
      case "unblock": {
        const r = await removeTimeOff(
          deps,
          String(body.date ?? ""),
          String(body.id ?? ""),
        );
        return json(r, r.ok ? 200 : 404);
      }
      case "reviews":
        return json({ ok: true, reviews: await ownerReviews(deps.store) });
      case "addReview": {
        const parsed = reviewSchema.safeParse(body);
        if (!parsed.success)
          return json(
            {
              ok: false,
              error: "invalid",
              message: parsed.error.issues[0]?.message,
              field: parsed.error.issues[0]?.path[0],
            },
            400,
          );
        const r = await addReview(deps.store, parsed.data, deps.now());
        // Pages that show reviews rebuild on their next visit.
        if (r.ok) revalidateTag(REVIEWS_TAG, { expire: 0 });
        return json(r, r.ok ? 200 : 409);
      }
      case "gifts":
        return json({ ok: true, gifts: await ownerGifts(deps.store) });
      case "addGift": {
        const parsed = giftSchema.safeParse(body);
        if (!parsed.success)
          return json(
            {
              ok: false,
              error: "invalid",
              message: parsed.error.issues[0]?.message,
            },
            400,
          );
        const r = await addGift(deps.store, parsed.data, deps.now());
        return json(r, r.ok ? 200 : 500);
      }
      case "useGift": {
        const r = await spendGift(
          deps.store,
          String(body.code ?? ""),
          body.amount,
          body.date,
        );
        return json(r, r.ok ? 200 : 400);
      }
      case "removeGift": {
        const r = await removeGift(deps.store, String(body.code ?? ""));
        return json(r, r.ok ? 200 : 404);
      }
      case "members":
        return json({ ok: true, members: await ownerMembers(deps) });
      case "addMember": {
        const parsed = memberSchema.safeParse(body);
        if (!parsed.success)
          return json(
            {
              ok: false,
              error: "invalid",
              message: parsed.error.issues[0]?.message,
            },
            400,
          );
        const r = await ownerAddMember(deps, parsed.data);
        return json(r, r.ok ? 200 : 400);
      }
      case "memberPaid": {
        const r = await ownerMemberPaid(deps, body);
        return json(r, r.ok ? 200 : 400);
      }
      case "memberUndoPaid": {
        const r = await ownerMemberUndoPaid(deps, String(body.id ?? ""));
        return json(r, r.ok ? 200 : 404);
      }
      case "stopMember": {
        const r = await ownerStopMember(deps, body);
        return json(r, r.ok ? 200 : 400);
      }
      case "removeMember": {
        const r = await ownerRemoveMember(deps, String(body.id ?? ""));
        return json(r, r.ok ? 200 : 404);
      }
      case "removeReview": {
        const r = await removeReview(deps.store, String(body.id ?? ""));
        if (r.ok) revalidateTag(REVIEWS_TAG, { expire: 0 });
        return json(r, r.ok ? 200 : 404);
      }
      case "promos":
        return json({ ok: true, promos: await ownerPromos(deps.store) });
      case "addPromo": {
        const parsed = promoSchema.safeParse(body);
        if (!parsed.success)
          return json(
            {
              ok: false,
              error: "invalid",
              message: parsed.error.issues[0]?.message,
              field: parsed.error.issues[0]?.path[0],
            },
            400,
          );
        const r = await addPromo(deps.store, parsed.data, deps.now());
        // Every page shows the bar, so they all rebuild on their next visit.
        if (r.ok) revalidateTag(PROMOS_TAG, { expire: 0 });
        return json(r, r.ok ? 200 : 409);
      }
      case "removePromo": {
        const r = await removePromo(deps.store, String(body.id ?? ""));
        if (r.ok) revalidateTag(PROMOS_TAG, { expire: 0 });
        return json(r, r.ok ? 200 : 404);
      }
      default:
        return json({ ok: false, error: "invalid" }, 400);
    }
  } catch (err) {
    return storeFailure("Owner page", err);
  }
}
