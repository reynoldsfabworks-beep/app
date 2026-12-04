import { randomBytes } from "node:crypto";
import { z } from "zod";
import { business } from "@config/business";
import { DATE_RE } from "./booking";
import { REVIEW_SOURCES } from "./reviewSources";
import type { Store, StoredReview } from "./store";

/**
 * Customer reviews. The owner adds real reviews on the owner page (/admin);
 * they are kept in the booking database and shown on the home page. Reviews
 * written into config/business.ts `reviews` are shown too.
 *
 * Only real reviews, from real customers who agreed to have them shown.
 * See docs/LEGAL_REVIEW.md, section 7.
 */

export { REVIEW_SOURCES };

/** Cache tag for every page that shows reviews. */
export const REVIEWS_TAG = "reviews";

/** Most reviews kept, so the home page and the database stay small. */
export const MAX_REVIEWS = 200;

/** How many reviews the home page shows. */
export const HOME_REVIEWS = 6;

export type PublicReview = Omit<StoredReview, "addedAt">;

const todayUtc = () => new Date().toISOString().slice(0, 10);

export const reviewSchema = z.object({
  author: z
    .string()
    .trim()
    .min(1, "Add the customer's name, the way they agreed to have it shown.")
    .max(60, "Keep the name under 60 characters."),
  city: z
    .string()
    .trim()
    .max(40, "Keep the city under 40 characters.")
    .default(""),
  rating: z.coerce
    .number()
    .int("Pick 1 to 5 stars.")
    .min(1, "Pick 1 to 5 stars.")
    .max(5, "Pick 1 to 5 stars."),
  body: z
    .string()
    .trim()
    .min(5, "Paste or type the review.")
    .max(1500, "Keep the review under 1,500 characters."),
  date: z
    .string()
    .regex(DATE_RE, "Pick the date the review was written.")
    .refine((d) => d <= todayUtc(), "The date can't be in the future."),
  source: z.enum(REVIEW_SOURCES, {
    error: "Pick where the review came from.",
  }),
  confirm: z.literal(true, {
    error:
      "Please confirm this is a real customer's review and that they agreed to have it shown.",
  }),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

/** Newest first; reviews written the same day keep the order they were added. */
export function sortReviews<T extends { date: string; addedAt?: number }>(
  list: T[],
): T[] {
  return [...list].sort(
    (a, b) =>
      b.date.localeCompare(a.date) || (b.addedAt ?? 0) - (a.addedAt ?? 0),
  );
}

/** Reviews written into config/business.ts, in the same shape. */
export function configReviews(): PublicReview[] {
  return business.reviews.map((r, i) => ({
    id: `config-${i}`,
    author: r.author,
    rating: r.rating,
    body: r.body,
    date: r.date,
    ...(r.source ? { source: r.source } : {}),
  }));
}

/** Strips the internal timestamp before a review leaves the server. */
export function toPublic(r: StoredReview): PublicReview {
  const { addedAt, ...rest } = r;
  void addedAt;
  return rest;
}

export const newReviewId = () => `r_${randomBytes(10).toString("hex")}`;

export async function ownerReviews(store: Store): Promise<StoredReview[]> {
  return sortReviews(await store.listReviews());
}

export async function addReview(
  store: Store,
  input: ReviewInput,
  now: number,
  id: string = newReviewId(),
): Promise<{ ok: true; review: StoredReview } | { ok: false; error: "full" }> {
  const existing = await store.listReviews();
  if (existing.length >= MAX_REVIEWS) return { ok: false, error: "full" };
  const review: StoredReview = {
    id,
    author: input.author,
    ...(input.city ? { city: input.city } : {}),
    rating: input.rating,
    body: input.body,
    date: input.date,
    source: input.source,
    addedAt: now,
  };
  await store.putReview(review);
  return { ok: true, review };
}

export async function removeReview(
  store: Store,
  id: string,
): Promise<{ ok: boolean }> {
  if (!/^r_[0-9a-f]{20}$/.test(id)) return { ok: false };
  return { ok: await store.removeReview(id) };
}

/** "October 2026" */
export function reviewMonth(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
