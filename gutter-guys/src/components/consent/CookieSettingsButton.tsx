"use client";

import { openConsentSettings } from "@/lib/consent";

/** Reopens the analytics choice panel. */
export function CookieSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={openConsentSettings} className={className}>
      Cookie settings
    </button>
  );
}
