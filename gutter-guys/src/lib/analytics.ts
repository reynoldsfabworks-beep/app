"use client";

import { track } from "@vercel/analytics";
import { analyticsAllowed } from "./consent";

/** Custom events sent to Vercel Analytics. Keep names stable for reporting. Never send personal data. */
export type AnalyticsEvent =
  | { name: "Call Click"; props: { location: string } }
  | {
      name: "Quote Submitted";
      props: { service: string; photos: number; source: string };
    }
  | { name: "Estimate Requested"; props: { stories: number; addOns: number } }
  | { name: "Quote Visit Booked"; props: { services: number } }
  | { name: "Job Booked"; props: { offer: string; plan: string } }
  | { name: "Price Saved"; props: { offer: string } }
  | { name: "Text Click"; props: { location: string } }
  | { name: "Quote Visit Cancelled"; props: Record<string, never> };

/**
 * Removes the query string and fragment from an analytics event's URL, so a
 * ZIP code or other form value in the address is never sent.
 */
export function withoutQuery<T extends { url: string }>(event: T): T {
  const cut = event.url.search(/[?#]/);
  return cut === -1 ? event : { ...event, url: event.url.slice(0, cut) };
}

export function trackEvent(event: AnalyticsEvent): void {
  if (!analyticsAllowed()) return;
  try {
    track(event.name, event.props);
  } catch {
    // Analytics must never break the page.
  }
}
