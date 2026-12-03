import { business } from "@/content/business";
import { siteConfig } from "@/content/site";

/** Canonical origin. The apex domain is canonical; www redirects to it. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || `https://${business.domain}`).replace(/\/$/, "");

export function absoluteUrl(path = "/"): string {
  return path === "/" ? `${siteUrl}/` : `${siteUrl}${path}`;
}

export const telHref = `tel:${business.phone.e164}`;
export const callLabel = `${siteConfig.cta.callPrefix} ${business.phone.display}`;

/** One plain sentence: who, what, where, phone. Generated from config so it matches everywhere. */
export function entitySentence(): string {
  return `${business.name} provides ${business.service} in the ${business.areaName}. Call ${business.phone.display}.`;
}

/** Brand logo path used in JSON-LD and the OG image. Replace the file in /public/brand. */
export const logoPath = "/brand/logo-mark-512.png";

/** "December 3, 2026" from an ISO date, without timezone drift. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
