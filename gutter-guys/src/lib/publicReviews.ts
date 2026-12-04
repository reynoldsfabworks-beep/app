import { cacheLife, cacheTag } from "next/cache";
import {
  REVIEWS_TAG,
  configReviews,
  sortReviews,
  toPublic,
  type PublicReview,
} from "./reviews";
import { redisStore, storeConfig } from "./store";

/**
 * Every review for the public site: the owner's (from the database) and any
 * in config, newest first. Cached, and refreshed as soon as the owner adds
 * or removes one (the owner API revalidates the "reviews" tag). If the
 * database cannot be reached, the site shows the config reviews and tries
 * again within the hour.
 */
export async function publicReviews(): Promise<PublicReview[]> {
  "use cache";
  cacheTag(REVIEWS_TAG);
  const cfg = storeConfig();
  let stored: PublicReview[] = [];
  let failed = false;
  if (cfg) {
    try {
      stored = sortReviews(await redisStore(cfg).listReviews()).map(toPublic);
    } catch {
      failed = true;
      console.error("[reviews] Could not load reviews from the database.");
    }
  }
  if (failed) cacheLife("hours");
  else cacheLife("days");
  return sortReviews([...stored, ...configReviews()]);
}
