import { siteConfig } from "@/content/site";

/** Seasonal one-liner for a month (1-12). Pure, so it is easy to test. */
export function seasonMessage(month: number): string {
  return siteConfig.seasonMessages[month] ?? siteConfig.seasonMessages[10];
}

/** Current month in the Bay Area's time zone. */
export function bayAreaMonth(date: Date): number {
  const m = new Intl.DateTimeFormat("en-US", { month: "numeric", timeZone: "America/Los_Angeles" }).format(date);
  return Number(m);
}

export function bayAreaYear(date: Date): number {
  return Number(new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "America/Los_Angeles" }).format(date));
}
