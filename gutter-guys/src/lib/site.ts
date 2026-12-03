import { business } from "@config/business";

/**
 * Canonical origin, from one setting: SITE_URL (e.g. https://example.com).
 * Falls back to Vercel's production domain, then localhost.
 * The apex domain is canonical; www redirects to it (see next.config.ts).
 */
export function resolveSiteUrl(env: Record<string, string | undefined> = process.env): string {
  const raw =
    env.SITE_URL?.trim() ||
    (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export const siteUrl = resolveSiteUrl();

export function absoluteUrl(path = "/"): string {
  return path === "/" ? siteUrl : `${siteUrl}${path}`;
}

export const siteHost = new URL(siteUrl).host;

export const telHref = `tel:${business.phone.e164}`;

/**
 * True only on Vercel production deployments. Placeholder images and
 * unpublished prices are shown everywhere else so they can be checked.
 */
export const isProductionDeploy = process.env.VERCEL_ENV === "production";

/** Placeholder photo slots and the demo before/after slider. */
export const showPlaceholders = !isProductionDeploy;

/** Logo used in JSON-LD: the configured square file, or the PNG from app/logo.png/route.tsx. */
export const logoPath = business.logoFiles.square || "/logo.png";

/** "December 3, 2026" from an ISO date, without time zone drift. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
