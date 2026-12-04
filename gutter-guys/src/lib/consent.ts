"use client";

/**
 * The visitor's analytics choice, kept in this browser's localStorage.
 * Nothing is sent anywhere. Cookie-free analytics count visits unless the
 * visitor turns them off ("denied"). A browser sending Global Privacy
 * Control or Do Not Track counts as "off" until the visitor chooses otherwise.
 */

export const CONSENT_KEY = "gg-consent-v1";
const CHANGE_EVENT = "gg:consent-change";
const OPEN_EVENT = "gg:consent-open";

export type ConsentChoice = "granted" | "denied";
/** "unset": no choice yet; "gpc": no choice, but the browser asks not to be tracked (GPC or DNT). */
export type ConsentState = ConsentChoice | "unset" | "gpc";

/** Used when localStorage is blocked, so a choice still holds for this page view. */
let memoryChoice: ConsentChoice | null = null;

export function readConsent(): ConsentState {
  let stored: string | null = memoryChoice;
  try {
    stored = window.localStorage.getItem(CONSENT_KEY) ?? memoryChoice;
  } catch {
    // Storage blocked: fall back to the in-memory choice.
  }
  if (stored === "granted" || stored === "denied") return stored;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.globalPrivacyControl === true || nav.doNotTrack === "1"
    ? "gpc"
    : "unset";
}

/** True unless the visitor turned analytics off or the browser asks not to be tracked. */
export const countsVisit = (state: ConsentState | "ssr"): boolean =>
  state === "granted" || state === "unset";

export function analyticsAllowed(): boolean {
  return typeof window !== "undefined" && countsVisit(readConsent());
}

export function saveConsent(choice: ConsentChoice): void {
  memoryChoice = choice;
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Storage blocked: the choice lasts for this page view only.
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: choice }));
}

export function subscribeConsent(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Opens the choice panel again (the footer's "Cookie settings" button). */
export function openConsentSettings(): void {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onOpenConsentSettings(handler: () => void): () => void {
  window.addEventListener(OPEN_EVENT, handler);
  return () => window.removeEventListener(OPEN_EVENT, handler);
}
