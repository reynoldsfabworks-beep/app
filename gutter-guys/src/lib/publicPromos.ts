import { cacheLife, cacheTag } from "next/cache";
import {
  PROMOS_TAG,
  livePromos,
  promoToday,
  toPublicPromo,
  type PublicPromo,
} from "./promos";
import { redisStore, storeConfig } from "./store";

/**
 * The promotions showing today, newest first, for the public site. Cached,
 * and refreshed as soon as the owner adds or removes one (the owner API
 * revalidates the "promos" tag). It is also checked again every hour, so a
 * promotion starts and ends within an hour of midnight. If the database
 * cannot be reached, the site shows none.
 */
export async function publicPromos(): Promise<PublicPromo[]> {
  "use cache";
  cacheTag(PROMOS_TAG);
  cacheLife("hours");
  const cfg = storeConfig();
  if (!cfg) return [];
  try {
    const list = await redisStore(cfg).listPromos();
    return livePromos(list, promoToday()).map(toPublicPromo);
  } catch {
    console.error("[promos] Could not load promotions from the database.");
    return [];
  }
}
