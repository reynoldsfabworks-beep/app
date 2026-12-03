"use client";

import { track } from "@vercel/analytics";
import { analyticsAllowed } from "./consent";

/** Custom events sent to Vercel Analytics. Keep names stable for reporting. Never send personal data. */
export type AnalyticsEvent =
  | { name: "Call Click"; props: { location: string } }
  | { name: "Quote Submitted"; props: { service: string; photos: number; source: string } }
  | { name: "Estimate Requested"; props: { stories: number; addOns: number } };

export function trackEvent(event: AnalyticsEvent): void {
  if (!analyticsAllowed()) return;
  try {
    track(event.name, event.props);
  } catch {
    // Analytics must never break the page.
  }
}
