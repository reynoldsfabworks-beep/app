import type { DayOfWeek, OpeningHours } from "@config/business";

const order: DayOfWeek[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function time(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function dayRange(days: DayOfWeek[]): string {
  const sorted = [...days].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const consecutive = sorted.every((d, i) => i === 0 || order.indexOf(d) === order.indexOf(sorted[i - 1]) + 1);
  if (sorted.length > 2 && consecutive) return `${sorted[0]} to ${sorted[sorted.length - 1]}`;
  return sorted.join(", ");
}

/** "Monday to Saturday, 7 AM to 6 PM" */
export function formatHours(hours: OpeningHours[]): string {
  return hours.map((h) => `${dayRange(h.days)}, ${time(h.opens)} to ${time(h.closes)}`).join("; ");
}
