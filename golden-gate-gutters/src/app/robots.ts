import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/**
 * Search and AI crawlers we explicitly welcome. A crawler that matches a
 * named group ignores the "*" group, so every group repeats the same rules.
 * Also check that Vercel Firewall / Attack Challenge Mode is not blocking them.
 */
export const namedCrawlers = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
] as const;

export default function robots(): MetadataRoute.Robots {
  const rule = { allow: "/", disallow: "/api/" };
  return {
    rules: [...namedCrawlers.map((userAgent) => ({ userAgent, ...rule })), { userAgent: "*", ...rule }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
