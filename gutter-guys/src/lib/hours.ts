import type { DayOfWeek, OpeningHours } from "@config/business";

const order: DayOfWeek[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function time(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0
    ? `${h12} ${suffix}`
    : `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function dayRange(days: DayOfWeek[]): string {
  const sorted = [...days].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const consecutive = sorted.every(
    (d, i) => i === 0 || order.indexOf(d) === order.indexOf(sorted[i - 1]) + 1,
  );
  if (sorted.length > 2 && consecutive)
    return `${sorted[0]} to ${sorted[sorted.length - 1]}`;
  return sorted.join(", ");
}

/** True when the hours cover every day around the clock. */
export function isAlwaysOpen(hours: OpeningHours[] | undefined): boolean {
  if (!hours?.length) return false;
  const days = new Set(
    hours
      .filter((h) => h.opens === "00:00" && h.closes === "23:59")
      .flatMap((h) => h.days),
  );
  return order.every((d) => days.has(d));
}

/** "Monday to Saturday, 7 AM to 6 PM", or "Open 24 hours, 7 days a week". */
export function formatHours(hours: OpeningHours[]): string {
  if (isAlwaysOpen(hours)) return "Open 24 hours, 7 days a week";
  return hours
    .map((h) => `${dayRange(h.days)}, ${time(h.opens)} to ${time(h.closes)}`)
    .join("; ");
}
