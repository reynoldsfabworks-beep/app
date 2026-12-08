import { randomBytes } from "node:crypto";
import { z } from "zod";
import { business } from "@config/business";
import { offers } from "@config/offers";
import { DATE_RE, localParts } from "./booking";
import {
  PROMO_MAX_DOLLARS,
  PROMO_MAX_PERCENT,
  PROMO_OFF_KINDS,
} from "./promoDiscount";
import type { Store, StoredPromo } from "./store";

/**
 * Promotions and ads the owner writes on the owner page (/admin). Each one
 * shows on the site from its start day to its end day: as a bar at the top
 * of every page, a card on the home page, or both. Added Dec 8, 2026 at
 * Jacob's request.
 *
 * A promotion can also take money off (dollars or percent, every job or
 * one): the booking page shows it in the price and the server takes it off
 * jobs booked while it runs (src/lib/promoDiscount.ts). Anything else it
 * promises is honored at the job. Never offer anything for a review. See
 * docs/LEGAL_REVIEW.md ("Promotions").
 */

/** Cache tag for every page that shows promotions (all of them: the bar). */
export const PROMOS_TAG = "promos";

/** Most promotions kept, running or not. */
export const MAX_PROMOS = 20;

/** Longest one may run, in days. */
export const MAX_PROMO_DAYS = 366;

export const PROMO_PLACES = ["banner", "home", "both"] as const;
export type PromoPlace = (typeof PROMO_PLACES)[number];

/** Where the button goes, besides a job's own booking page (an offer id). */
export const PROMO_LINKS = ["none", "book", "quote", "call"] as const;

export type PublicPromo = Omit<StoredPromo, "addedAt">;

const timeZone = business.booking?.timeZone ?? "America/Los_Angeles";

/** Today in the Bay Area, "2026-12-08". */
export const promoToday = (now: number = Date.now()) =>
  localParts(now, timeZone).date;

const dayNumber = (date: string) =>
  Math.round(new Date(`${date}T00:00:00Z`).getTime() / 86_400_000);

const isLink = (v: string) =>
  (PROMO_LINKS as readonly string[]).includes(v) ||
  offers.some((o) => o.id === v);

export const promoSchema = z
  .object({
    headline: z
      .string()
      .trim()
      .min(3, "Write a short headline.")
      .max(80, "Keep the headline under 80 characters."),
    body: z
      .string()
      .trim()
      .max(240, "Keep the details under 240 characters.")
      .default(""),
    link: z.string().refine(isLink, "Pick where the button goes."),
    starts: z.string().regex(DATE_RE, "Pick the day it starts."),
    ends: z.string().regex(DATE_RE, "Pick the day it ends."),
    place: z.enum(PROMO_PLACES, { error: "Pick where it shows." }),
    offKind: z
      .enum(PROMO_OFF_KINDS, { error: "Pick the money off, or none." })
      .default("none"),
    offAmount: z.number({ error: "Enter a whole number." }).default(0),
    offOffer: z
      .string()
      .default("all")
      .refine(
        (v) => v === "all" || offers.some((o) => o.id === v),
        "Pick which jobs it covers.",
      ),
    confirm: z.literal(true, {
      error:
        "Please confirm it is true and that you will honor it for every customer who asks while it runs.",
    }),
  })
  .superRefine((p, ctx) => {
    // Gifts or discounts for reviews break FTC, Google and Yelp rules.
    if (/review/i.test(`${p.headline} ${p.body}`))
      ctx.addIssue({
        code: "custom",
        path: [/review/i.test(p.headline) ? "headline" : "body"],
        message:
          "A promotion can't mention reviews. Offering anything for a review breaks FTC, Google and Yelp rules.",
      });
    if (p.ends < p.starts)
      ctx.addIssue({
        code: "custom",
        path: ["ends"],
        message: "The end day can't be before the start day.",
      });
    else if (dayNumber(p.ends) - dayNumber(p.starts) >= MAX_PROMO_DAYS)
      ctx.addIssue({
        code: "custom",
        path: ["ends"],
        message: "A promotion can run for a year at most.",
      });
    else if (p.ends < promoToday())
      ctx.addIssue({
        code: "custom",
        path: ["ends"],
        message: "The end day has already passed.",
      });
    const max =
      p.offKind === "dollars"
        ? PROMO_MAX_DOLLARS
        : p.offKind === "percent"
          ? PROMO_MAX_PERCENT
          : 0;
    if (
      max > 0 &&
      !(Number.isInteger(p.offAmount) && p.offAmount >= 1 && p.offAmount <= max)
    )
      ctx.addIssue({
        code: "custom",
        path: ["offAmount"],
        message: `Enter the ${p.offKind === "dollars" ? "dollars" : "percent"} off, a whole number from 1 to ${max}.`,
      });
  });

export type PromoInput = z.infer<typeof promoSchema>;

/** Newest start first; the same start day, newest added first. */
export function sortPromos<T extends { starts: string; addedAt?: number }>(
  list: T[],
): T[] {
  return [...list].sort(
    (a, b) =>
      b.starts.localeCompare(a.starts) || (b.addedAt ?? 0) - (a.addedAt ?? 0),
  );
}

/** The promotions showing on `today`, newest first. */
export function livePromos<
  T extends { starts: string; ends: string; addedAt?: number },
>(list: T[], today: string): T[] {
  return sortPromos(list.filter((p) => p.starts <= today && today <= p.ends));
}

/** Strips the internal timestamp before a promotion leaves the server. */
export function toPublicPromo(p: StoredPromo): PublicPromo {
  const { addedAt, ...rest } = p;
  void addedAt;
  return rest;
}

export type PromoAction =
  | { kind: "link"; href: string; label: string }
  | { kind: "call"; label: string };

/** The button for a promotion, or null for none. */
export function promoAction(link: string, online: boolean): PromoAction | null {
  if (link === "none") return null;
  if (link === "call")
    return { kind: "call", label: `Call ${business.phone.display}` };
  if (link === "quote" || !online)
    return { kind: "link", href: "/quote", label: "Get a quote" };
  if (link === "book")
    return { kind: "link", href: "/book", label: "See your price and book" };
  const offer = offers.find((o) => o.id === link);
  return offer
    ? {
        kind: "link",
        href: `/book?offer=${offer.id}`,
        label: "See your price and book",
      }
    : { kind: "link", href: "/book", label: "See your price and book" };
}

/** "December 31" */
export function promoDay(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export const newPromoId = () => `p_${randomBytes(10).toString("hex")}`;

export async function ownerPromos(store: Store): Promise<StoredPromo[]> {
  return sortPromos(await store.listPromos());
}

export async function addPromo(
  store: Store,
  input: PromoInput,
  now: number,
  id: string = newPromoId(),
): Promise<{ ok: true; promo: StoredPromo } | { ok: false; error: "full" }> {
  const existing = await store.listPromos();
  if (existing.length >= MAX_PROMOS) return { ok: false, error: "full" };
  const promo: StoredPromo = {
    id,
    headline: input.headline,
    body: input.body,
    link: input.link,
    starts: input.starts,
    ends: input.ends,
    place: input.place,
    ...(input.offKind !== "none"
      ? {
          off: {
            kind: input.offKind,
            amount: input.offAmount,
            ...(input.offOffer !== "all" ? { offer: input.offOffer } : {}),
          },
        }
      : {}),
    addedAt: now,
  };
  await store.putPromo(promo);
  return { ok: true, promo };
}

export async function removePromo(
  store: Store,
  id: string,
): Promise<{ ok: boolean }> {
  if (!/^p_[0-9a-f]{20}$/.test(id)) return { ok: false };
  return { ok: await store.removePromo(id) };
}
