import path from "node:path";
import type { NextConfig } from "next";
import { business } from "./config/business";

// Pin the project root to this folder (the repository also holds other apps).
const projectRoot = path.resolve(__dirname);

/**
 * One setting decides the canonical domain: SITE_URL, e.g. https://example.com
 * (apex, no trailing slash). www and any OLD_DOMAINS redirect to it with a 301.
 */
const siteUrl = (process.env.SITE_URL || "").replace(/\/+$/, "");
const canonicalHost = siteUrl ? new URL(siteUrl).host : "";

/** Comma-separated list of previous domains, e.g. "old-name.com,www.old-name.com". */
const oldDomains = (process.env.OLD_DOMAINS || "")
  .split(",")
  .map((d) => d.trim().toLowerCase())
  .filter(Boolean);

/**
 * /review (the "Leave a Google review" buttons, printed cards and receipts)
 * goes straight to Google once googleReviewUrl is set in config/business.ts.
 * Until then src/app/review/page.tsx says reviews open soon.
 */
const reviewUrl = business.googleReviewUrl.trim();
const reviewRedirect = /^https:\/\//.test(reviewUrl)
  ? [{ source: "/review", destination: reviewUrl, permanent: false }]
  : [];

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  outputFileTracingRoot: projectRoot,
  turbopack: {
    root: projectRoot,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    // Booking links share /quote/manage for jobs and quote visits.
    const moved = [
      { source: "/book/manage", destination: "/quote/manage", permanent: true },
      ...reviewRedirect,
    ];
    if (!canonicalHost) return moved;
    const hosts = [
      // www -> apex (also set this redirect in Vercel's Domains screen).
      ...(canonicalHost.startsWith("www.") ? [] : [`www.${canonicalHost}`]),
      ...oldDomains.filter((d) => d !== canonicalHost),
    ];
    return [
      ...hosts.map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        destination: `${siteUrl}/:path*`,
        statusCode: 301 as const,
      })),
      ...moved,
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
