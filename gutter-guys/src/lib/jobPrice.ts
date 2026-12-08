import {
  homeZones,
  offers,
  plansEverywhereAtLeastWeeks,
  tripFees,
  type Extra,
  type Offer,
  type Plan,
  type Stories,
} from "@config/offers";
import { zipZone } from "./zipZones";

/**
 * Prices and job lengths for jobs booked online. Pure, so the browser shows
 * exactly the price the server charges, and the tests can check both.
 */

export type JobInput = {
  offer: string;
  /** Home measure: stories and living area in sq ft. */
  stories?: number;
  sqft?: number;
  /** Choice measure: the option id. */
  option?: string;
  /** Count or hours measure. */
  qty?: number;
  /** Extra id to how many (1 for a yes/no extra). */
  extras?: Record<string, number>;
  /** Plan id, or "" or undefined for one time. */
  plan?: string;
  /** ZIP code of the home, for the trip fee. */
  zip?: string;
};

export type JobLine = { label: string; amount: number };

export type JobQuote = {
  offer: Offer;
  /** What the customer chose, in words: "2,000 sq ft, 2 stories". */
  size: string;
  lines: JobLine[];
  /** True when the minimum price lifted the total. */
  minimumApplied: boolean;
  plan: Plan | null;
  /** One visit, after the minimum, package and plan discounts. */
  perVisit: number;
  zone: 1 | 2 | 3 | 4 | null;
  tripFee: number;
  /** perVisit + tripFee. */
  total: number;
  /** Work minutes at the home, rounded up to 15. */
  minutes: number;
};

export type QuoteError =
  | "offer"
  | "size"
  | "option"
  | "qty"
  | "extra"
  | "plan"
  | "plan_zone"
  | "zone";

export const MIN_SQFT = 400;
export const MAX_SQFT = 10000;

const money = (n: number) => Math.round(n);
const fmt = (n: number) => n.toLocaleString("en-US");
const plural = (n: number, one: string, many: string) =>
  `${fmt(n)} ${n === 1 ? one : many}`;

export const getOffer = (id: string) => offers.find((o) => o.id === id);

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** True when the offer can be booked for this date ("2026-12-10"). */
export function inSeason(offer: Offer, date: string): boolean {
  if (!offer.season) return true;
  const day = date.slice(5);
  const { from, to } = offer.season;
  return from <= to ? day >= from && day <= to : day >= from || day <= to;
}

/** "November 1 to December 23", for offers booked only part of the year. */
export function seasonText(offer: Offer): string | null {
  if (!offer.season) return null;
  const monthDay = (md: string) =>
    `${MONTH_NAMES[Number(md.slice(0, 2)) - 1]} ${Number(md.slice(3))}`;
  return `${monthDay(offer.season.from)} to ${monthDay(offer.season.to)}`;
}

/** True when a plan can be booked in a zone (unknown zone: shown, checked later). */
export function planAllowed(plan: Plan, zone: number | null): boolean {
  if (plan.everyWeeks >= plansEverywhereAtLeastWeeks) return true;
  return zone === null || (homeZones as number[]).includes(zone);
}

function extraQty(extra: Extra, raw: number | undefined): number | null {
  const n = Math.floor(Number(raw ?? 0));
  if (!Number.isFinite(n) || n < 0) return null;
  if (n === 0) return 0;
  if (!extra.per) return 1;
  return n > extra.per.max ? null : n;
}

/**
 * The price and length of a job, or the first thing wrong with the input.
 * `zip` may be left out to price a job before the address is known.
 */
export function quoteJob(
  input: JobInput,
): { ok: true; quote: JobQuote } | { ok: false; error: QuoteError } {
  const offer = getOffer(input.offer);
  if (!offer) return { ok: false, error: "offer" };
  const m = offer.measure;

  const lines: JobLine[] = [];
  let minutes = offer.baseMinutes;
  let size = "";
  /** Units of the main measure, for extras priced per unit. */
  let measureUnits = 1;

  if (m.kind === "home") {
    const stories = Number(input.stories) as Stories;
    const sqft = Math.round(Number(input.sqft));
    if (![1, 2, 3].includes(stories)) return { ok: false, error: "size" };
    if (!Number.isFinite(sqft) || sqft < MIN_SQFT || sqft > MAX_SQFT)
      return { ok: false, error: "size" };
    size = `${fmt(sqft)} sq ft, ${plural(stories, "story", "stories")}`;
    // A package (with a base) shows its own price, never a minimum line.
    const amount = money((m.base ?? 0) + sqft * m.perSqFt[stories]);
    lines.push({
      label: offer.name,
      amount: m.base === undefined ? amount : Math.max(offer.minimum, amount),
    });
    minutes += (m.minutesPer1000 * sqft * m.storyFactor[stories]) / 1000;
  } else if (m.kind === "choice") {
    const opt = m.options.find((o) => o.id === input.option);
    if (!opt) return { ok: false, error: "option" };
    size = opt.label;
    lines.push({ label: `${offer.name}: ${opt.label}`, amount: opt.price });
    minutes += opt.minutes;
  } else {
    const qty = Math.floor(Number(input.qty));
    if (!Number.isFinite(qty) || qty < m.min || qty > m.max)
      return { ok: false, error: "qty" };
    measureUnits = qty;
    if (m.kind === "hours") {
      size = plural(qty, "hour", "hours");
      lines.push({ label: `${offer.name}, ${size}`, amount: qty * m.rate });
      minutes += qty * 60;
    } else {
      size = plural(qty, m.unit, m.units);
      lines.push({
        label: `${offer.name}, ${size}`,
        amount: money(m.first + m.each * (qty - 1)),
      });
      minutes += m.minutesEach * qty;
    }
  }

  const chosen = new Set<string>();
  for (const extra of offer.extras) {
    const n = extraQty(extra, input.extras?.[extra.id]);
    if (n === null) return { ok: false, error: "extra" };
    if (n === 0) continue;
    chosen.add(extra.id);
    if (extra.perMeasureUnit) {
      lines.push({
        label: extra.label,
        amount: money(extra.price * measureUnits),
      });
      minutes += extra.minutes * measureUnits;
    } else if (extra.per) {
      lines.push({
        label: `${extra.label} (${plural(n, extra.per.unit, extra.per.units)})`,
        amount: money(extra.price * n),
      });
      minutes += extra.minutes * n;
    } else {
      lines.push({ label: extra.label, amount: extra.price });
      minutes += extra.minutes;
    }
  }

  let subtotal = lines.reduce((sum, l) => sum + l.amount, 0);

  if (offer.bundle && offer.bundle.extras.every((id) => chosen.has(id))) {
    const off = money(subtotal * (1 - offer.bundle.factor));
    if (off > 0) {
      lines.push({
        label: `${offer.bundle.label}, ${Math.round((1 - offer.bundle.factor) * 100)}% off`,
        amount: -off,
      });
      subtotal -= off;
    }
  }

  const minimumApplied = subtotal < offer.minimum;
  if (minimumApplied) {
    lines.push({
      label: `Minimum job price is $${offer.minimum}`,
      amount: offer.minimum - subtotal,
    });
    subtotal = offer.minimum;
  }

  let plan: Plan | null = null;
  if (input.plan) {
    plan = offer.plans?.find((pl) => pl.id === input.plan) ?? null;
    if (!plan) return { ok: false, error: "plan" };
  } else if (offer.planOnly) {
    return { ok: false, error: "plan" };
  }

  let perVisit = subtotal;
  if (plan && plan.factor !== 1) {
    const change = money(subtotal * plan.factor) - subtotal;
    lines.push({
      label:
        change < 0
          ? `${plan.label}: ${Math.round((1 - plan.factor) * 100)}% off each visit`
          : `${plan.label}: longer between visits`,
      amount: change,
    });
    perVisit = subtotal + change;
  }

  let zone: JobQuote["zone"] = null;
  if (input.zip) {
    zone = zipZone(input.zip);
    if (zone === null) return { ok: false, error: "zone" };
    if (plan && !planAllowed(plan, zone))
      return { ok: false, error: "plan_zone" };
  }
  const tripFee = zone ? tripFees[zone] : 0;

  return {
    ok: true,
    quote: {
      offer,
      size,
      lines,
      minimumApplied,
      plan,
      perVisit,
      zone,
      tripFee,
      total: perVisit + tripFee,
      minutes: Math.ceil(minutes / 15) * 15,
    },
  };
}

/** The lowest one-time price of an offer (plan-only offers: the lowest plan price). */
export function fromPrice(offer: Offer): number {
  const m = offer.measure;
  const base =
    m.kind === "home"
      ? (m.base ?? 0) + Math.min(...Object.values(m.perSqFt)) * 1000
      : m.kind === "choice"
        ? Math.min(...m.options.map((o) => o.price))
        : m.kind === "hours"
          ? m.rate * m.min
          : m.first + m.each * (m.min - 1);
  const once = Math.max(offer.minimum, money(base));
  if (!offer.planOnly) return once;
  const factors = (offer.plans ?? []).map((pl) => pl.factor);
  return money(once * Math.min(...factors, 1));
}

/** The lowest price of one visit on a plan: the one-time starting price times the plan's factor. */
export function planFromPrice(offer: Offer, plan: Plan): number {
  return money(fromPrice({ ...offer, planOnly: false }) * plan.factor);
}

/**
 * Offers booked from a service page (config/services.ts slug), cheapest
 * first, with follow-up visits (like a holiday light takedown) last.
 */
export const offersFor = (serviceSlug: string): Offer[] =>
  offers
    .filter((o) => o.service === serviceSlug)
    .sort(
      (a, b) =>
        Number(!!a.followUp) - Number(!!b.followUp) ||
        fromPrice(a) - fromPrice(b),
    );

/**
 * The lowest starting price for a service page, or null when it has no set
 * price. Follow-up visits don't count: holiday lights start at the hanging
 * price, not the cheaper takedown.
 */
export function serviceFromPrice(serviceSlug: string): number | null {
  const list = offersFor(serviceSlug);
  const main = list.find((o) => !o.followUp) ?? list[0];
  return main ? fromPrice(main) : null;
}

export type PriceLines = {
  /** How the main part is priced, one line each. */
  basis: string[];
  extras: string[];
  plans: string[];
  bundle?: string;
};

const pctOff = (factor: number) => `${Math.round((1 - factor) * 100)}% off`;

/**
 * An offer's prices in words, for the prices page, llms.txt and search
 * results: "$8 per panel", "Twice a year: 10% off each visit".
 */
export function priceLines(offer: Offer): PriceLines {
  const m = offer.measure;
  const basis: string[] = [];
  if (m.kind === "home" && m.base !== undefined) {
    // Packages: the set price, and up to what size it holds on two stories.
    const upTo =
      Math.floor(Math.round((offer.minimum - m.base) / m.perSqFt[2]) / 100) *
      100;
    basis.push(
      `${dollars(offer.minimum)} for homes up to ${fmt(upTo)} sq ft on one or two stories`,
      "Bigger and three-story homes are priced by size, shown when you book",
    );
  } else if (m.kind === "home")
    basis.push(
      `${priceText(m.perSqFt[1])} per square foot of the home for one story, ${priceText(m.perSqFt[2])} for two and ${priceText(m.perSqFt[3])} for three`,
    );
  else if (m.kind === "choice")
    for (const o of m.options) basis.push(`${o.label}: ${dollars(o.price)}`);
  else if (m.kind === "count") {
    basis.push(
      m.first === m.each
        ? `${priceText(m.first)} per ${m.unit}`
        : `${dollars(m.first)} for the first ${m.unit}, ${priceText(m.each)} for each one after`,
    );
  } else
    basis.push(
      `${dollars(m.rate)} per hour, ${plural(m.min, "hour", "hours")} or more`,
    );
  if (!offer.planOnly && !(m.kind === "home" && m.base !== undefined))
    basis.push(`Smallest visit ${dollars(offer.minimum)}`);
  if (offer.season) basis.push(`Booked ${seasonText(offer)}`);
  const unitOf = m.kind === "count" ? m.unit : "";
  const extras = offer.extras.map(
    (e) =>
      `${e.label}: ${priceText(e.price)}${e.per ? ` per ${e.per.unit}` : e.perMeasureUnit && unitOf ? ` per ${unitOf}` : ""}`,
  );
  const plans = (offer.plans ?? []).map((pl) =>
    pl.factor < 1
      ? `${pl.label}: ${pctOff(pl.factor)} each visit`
      : `${pl.label}: from ${dollars(planFromPrice(offer, pl))} a visit`,
  );
  const bundle =
    offer.bundle && offer.bundle.factor < 1
      ? `${offer.bundle.label}: ${pctOff(offer.bundle.factor)} the whole job with ${offer.extras
          .filter((e) => offer.bundle?.extras.includes(e.id))
          .map((e) => e.label.toLowerCase())
          .join(" and ")}`
      : undefined;
  return { basis, extras, plans, bundle };
}

/** "2 hours", "1 hour 30 minutes" */
export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const min = minutes % 60;
  const hours = h ? plural(h, "hour", "hours") : "";
  const mins = min ? `${min} minutes` : "";
  return [hours, mins].filter(Boolean).join(" ") || "0 minutes";
}

/** "$8", "$1.10": cents only when the price has them. */
export const priceText = (n: number) =>
  Number.isInteger(n) ? dollars(n) : `$${n.toFixed(2)}`;

/**
 * Extras that cost less when added to this job (ids ending in -same-visit),
 * e.g. { name: "Outside window cleaning", price: "$6 a window" }.
 */
export const sameVisitExtras = (
  offer: Offer,
): { name: string; price: string }[] =>
  offer.extras
    .filter((e) => e.id.endsWith("-same-visit"))
    .map((e) => ({
      name: e.label.replace(/, same visit$/, ""),
      price: `${priceText(e.price)}${e.per ? ` a ${e.per.unit}` : ""}`,
    }));

/** "$1,234" */
export const dollars = (n: number) =>
  `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US")}`;

/** The default input for an offer, for a fresh form. */
export function defaultInput(offer: Offer): JobInput {
  const m = offer.measure;
  return {
    offer: offer.id,
    stories: m.kind === "home" ? 1 : undefined,
    sqft: undefined,
    qty: m.kind === "count" || m.kind === "hours" ? m.default : undefined,
    extras: {},
    plan: offer.planOnly ? offer.plans?.[0]?.id : "",
  };
}
