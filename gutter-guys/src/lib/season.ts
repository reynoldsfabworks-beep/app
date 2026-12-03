/** Current month (1-12) in the Bay Area's time zone. */
export function bayAreaMonth(date: Date): number {
  return Number(new Intl.DateTimeFormat("en-US", { month: "numeric", timeZone: "America/Los_Angeles" }).format(date));
}

export function bayAreaYear(date: Date): number {
  return Number(new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "America/Los_Angeles" }).format(date));
}
