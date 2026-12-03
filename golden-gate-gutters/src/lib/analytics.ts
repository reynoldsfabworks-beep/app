"use client";

import { track } from "@vercel/analytics";

/** Custom events sent to Vercel Analytics. Keep names stable for reporting. */
export type AnalyticsEvent =
  | { name: "Call Click"; props: { location: string } }
  | { name: "Quote Submitted"; props: { homeType: string; timing: string; area: "served" | "unknown"; source: string } };

export function trackEvent(event: AnalyticsEvent): void {
  try {
    track(event.name, event.props);
  } catch {
    // Analytics must never break the page.
  }
}
