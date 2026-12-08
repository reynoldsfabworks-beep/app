import type { PromoOff } from "./promoDiscount";
import { randomBytes } from "node:crypto";

/**
 * Where quote visits and time off are kept: a small Redis database (Upstash,
 * connected through the Vercel Marketplace), reached over its REST API with
 * plain fetch. Tests use the in-memory store below with the same interface.
 *
 * Keys:
 *   gg:day:<date>   hash of the day's busy times: visits and time off
 *   gg:dates        sorted set of dates that have entries (score: day number)
 *   gg:visit:<id>   one visit's details (expires keepDays after the visit)
 *   gg:lock:<name>  short lock so two bookings cannot take the same time
 *   gg:rl:<key>     rate limit counters
 *   gg:reviews      hash of customer reviews the owner added (never expire)
 *   gg:plans        hash of active repeat plans (deleted when a plan stops)
 *   gg:refs         hash of referral links: first name, phone and credits
 *                   (deleted a year after the customer's last booking or
 *                   referral)
 *   gg:remind       hash of "remind me when it's due again" requests, kept
 *                   only for customers who ticked that box (deleted once the
 *                   owner sends the reminder, or a while after it was due)
 *   gg:gifts        hash of gift certificates the owner issued, by code. They
 *                   never expire (California Civil Code section 1749.5); the
 *                   owner deletes one when it is refunded or used up.
 *   gg:members      hash of home care members the owner added, with their
 *                   payments. A stopped member's visits are deleted; the
 *                   record stays as a billing record until the owner
 *                   deletes it.
 */

/** One busy stretch on a day: a booked visit or time the owner blocked. */
export type DayEntry = {
  kind: "visit" | "block";
  start: number;
  end: number;
  /** Owner's own label for time off, e.g. "Dentist". */
  note?: string;
};

/** A job booked online with its price, instead of a quote visit. */
export type JobDetails = {
  /** Offer id from config/offers.ts. */
  offer: string;
  name: string;
  /** What the customer chose: "2,000 sq ft, 2 stories". */
  size: string;
  /** Chosen extras, for the owner: "Downspout flushing (4 downspouts)". */
  lines: { label: string; amount: number }[];
  tripFee: number;
  zone: number;
  /** Price of this visit, after every discount below. */
  total: number;
  /** Work minutes at the home. */
  minutes: number;
  plan?: { id: string; label: string; everyWeeks: number };
  /** Dollars off from the neighbor deal, once a neighbor booked the same day. */
  neighborOff?: number;
  /** Dollars off because a friend's referral link was used, and whose. */
  referralOff?: number;
  referredBy?: string;
  /** Dollars off from the customer's own referral credit. */
  creditOff?: number;
  /** Dollars off because the home already has another repeat plan. */
  secondPlanOff?: number;
  /** Dollars off from a promotion running when it was booked, and its headline. */
  promoOff?: number;
  promo?: string;
  /**
   * The plan's first year, paid up front at this visit: how many visits,
   * the price of each, the dollars off this visit, and the total to collect.
   */
  prepaid?: { visits: number; perVisit: number; off: number; total: number };
  /** A gift certificate code given when booking, and its balance then. */
  gift?: { code: string; balance: number };
};

/**
 * A customer's referral link and the credits it has earned: one credit
 * (a discount on their next job) for each friend who booked with it.
 */
export type ReferralRecord = {
  /** "r_" plus 20 hex digits; the link is /book?ref=<code>. */
  code: string;
  name: string;
  phone: string;
  /** Unused credits. */
  credits: number;
  /** Friends who booked with the link. */
  friends: number;
  /** Last booking or referral, for deleting old records. */
  lastActive: number;
  createdAt: number;
};

/** A repeat plan: the first visit is booked normally, the rest repeat from it. */
export type PlanRecord = {
  /** "p_" plus the first visit's id hex. */
  id: string;
  visitId: string;
  offer: string;
  name: string;
  size: string;
  label: string;
  everyWeeks: number;
  /** Local date and window start of the first visit. */
  firstDate: string;
  time: string;
  /** Minutes held in the calendar each visit (work plus travel). */
  heldMinutes: number;
  /** Price of each repeat visit, trip fee included. */
  perVisit: number;
  /**
   * Price of each visit before the second-plan saving. Set while the home
   * has two or more plans; perVisit goes back to it when only one is left.
   */
  fullPerVisit?: number;
  /**
   * The first year was paid up front: visits covered, the price of each,
   * what was collected, and the date of the last visit it covers.
   */
  prepaid?: { visits: number; perVisit: number; total: number; until: string };
  /**
   * The home care member these visits belong to. Member visits cost nothing
   * each (perVisit is 0: the monthly payment covers them), start on
   * firstDate itself (there is no booked first visit), and are left out of
   * the repeat plans list and the second-plan saving.
   */
  member?: string;
  customer: {
    name: string;
    phone: string;
    email: string;
    street: string;
    city: string;
    zip: string;
  };
  notes: string;
  createdAt: number;
};

export type VisitRecord = {
  id: string;
  /** "job" when booked online with a price; quote visits leave it out. */
  kind?: "visit" | "job";
  job?: JobDetails;
  /** "2026-12-10T08:00" */
  slot: string;
  date: string;
  start: number;
  arrivalEnd: number;
  blockEnd: number;
  services: string[];
  name: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  zip: string;
  notes: string;
  createdAt: number;
};

/**
 * A customer asked, when booking, for a text when the job is due again.
 * Only what that text needs: no address or email.
 */
export type ReminderRecord = {
  /** The booked visit's id. */
  id: string;
  /** Offer id from config/offers.ts, for the booking link in the text. */
  offer: string;
  /** "Gutter cleaning" */
  job: string;
  name: string;
  phone: string;
  /** Date of the visit it was booked with: "2026-12-10". */
  lastDate: string;
  /** When the job is usually due again: "2027-12-10". */
  due: string;
  createdAt: number;
};

/** A gift certificate the owner issued after the buyer paid. */
export type GiftRecord = {
  /** "GIFT-" and two groups of four letters and digits: "GIFT-7KQM-2XHP". */
  code: string;
  /** Dollars paid for it. */
  amount: number;
  /** Dollars left to use. */
  balance: number;
  /** Who it is for and who it is from, as printed on it. */
  to: string;
  from: string;
  message: string;
  /** The buyer's phone, for the owner only. Never shown on the certificate. */
  buyerPhone: string;
  /** Each time some of it was used: the day and the dollars. */
  uses: { date: string; amount: number }[];
  createdAt: number;
};

/** One kind of visit in a membership, and its calendar plan. */
export type MemberVisit = {
  /** Offer id from config/offers.ts. */
  offer: string;
  /** "Gutter cleaning, twice a year" */
  label: string;
  everyWeeks: number;
  /** Local date and window start of the first visit of this kind. */
  firstDate: string;
  time: string;
  /** The plan price of one visit for this home, for the early-cancel rule. */
  value: number;
  /** The PlanRecord that puts these visits on the calendar. */
  planId: string;
};

/** A home care member the owner added. They pay once a month, any way agreed. */
export type MemberRecord = {
  /** "m_" plus 20 hex digits. */
  id: string;
  name: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  zip: string;
  sqft: number;
  stories: number;
  /** Dollars a month, as agreed when they joined. */
  monthly: number;
  /** Day of the first visit. Payments are due that day and the same day each month after. */
  startDate: string;
  visits: MemberVisit[];
  /** Each payment: the due date it pays for, dollars, the day paid and how. */
  payments: { due: string; amount: number; date: string; how: string }[];
  /** How they agreed to the rules: "By text". */
  agreed: string;
  notes: string;
  /** Set when they stop: the day, and what they owed under the early-cancel rule. */
  stopped?: { date: string; owed: number };
  createdAt: number;
};

/** A customer review the owner added on the owner page. */
export type StoredReview = {
  id: string;
  author: string;
  /** Optional city, e.g. "Fremont". */
  city?: string;
  /** 1 to 5 stars. */
  rating: number;
  body: string;
  /** When the customer wrote it, "2026-10-14". */
  date: string;
  /** Where it was posted, e.g. "Google". */
  source?: string;
  addedAt: number;
};

/** A promotion or ad the owner wrote on the owner page. */
export type StoredPromo = {
  id: string;
  headline: string;
  /** More detail, or "". */
  body: string;
  /** Where the button goes: "none", "book", "quote", "call" or an offer id. */
  link: string;
  /** First and last day it shows, "2026-12-08", in Bay Area time. */
  starts: string;
  ends: string;
  /** A bar at the top of every page, a card on the home page, or both. */
  place: "banner" | "home" | "both";
  /** Money taken off jobs booked online while it runs; none when left out. */
  off?: PromoOff;
  addedAt: number;
};

export interface Store {
  /** Dates from `from` to `to` (inclusive) that have, or had, entries. */
  activeDates(from: string, to: string): Promise<string[]>;
  /** Busy entries for each date, keyed by entry id. */
  days(dates: string[]): Promise<Record<string, Record<string, DayEntry>>>;
  putEntry(
    date: string,
    id: string,
    entry: DayEntry,
    expireAt: number,
  ): Promise<void>;
  /** True when the entry was there. */
  removeEntry(date: string, id: string): Promise<boolean>;
  getVisit(id: string): Promise<VisitRecord | null>;
  getVisits(ids: string[]): Promise<(VisitRecord | null)[]>;
  putVisit(v: VisitRecord, expireAt: number): Promise<void>;
  deleteVisit(id: string): Promise<void>;
  /** A short lock. Returns a release function, or null if it is taken. */
  lock(name: string, ms: number): Promise<(() => Promise<void>) | null>;
  /** Counts one hit in a fixed window and returns the count so far. */
  hit(key: string, windowSeconds: number): Promise<number>;
  /** Every review the owner added, in no particular order. */
  listReviews(): Promise<StoredReview[]>;
  putReview(r: StoredReview): Promise<void>;
  /** True when the review was there. */
  removeReview(id: string): Promise<boolean>;
  /** Every promotion the owner added, in no particular order. */
  listPromos(): Promise<StoredPromo[]>;
  putPromo(p: StoredPromo): Promise<void>;
  /** True when the promotion was there. */
  removePromo(id: string): Promise<boolean>;
  /** Every active repeat plan. */
  listPlans(): Promise<PlanRecord[]>;
  getPlan(id: string): Promise<PlanRecord | null>;
  putPlan(p: PlanRecord): Promise<void>;
  /** True when the plan was there. */
  removePlan(id: string): Promise<boolean>;
  /** Every referral link. */
  listReferrals(): Promise<ReferralRecord[]>;
  getReferral(code: string): Promise<ReferralRecord | null>;
  putReferral(r: ReferralRecord): Promise<void>;
  removeReferral(code: string): Promise<boolean>;
  /** Every "remind me when it's due again" request. */
  listReminders(): Promise<ReminderRecord[]>;
  putReminder(r: ReminderRecord): Promise<void>;
  /** True when the reminder was there. */
  removeReminder(id: string): Promise<boolean>;
  /** Every gift certificate. */
  listGifts(): Promise<GiftRecord[]>;
  getGift(code: string): Promise<GiftRecord | null>;
  putGift(g: GiftRecord): Promise<void>;
  /** True when the gift certificate was there. */
  removeGift(code: string): Promise<boolean>;
  /** Every home care member, stopped ones included. */
  listMembers(): Promise<MemberRecord[]>;
  getMember(id: string): Promise<MemberRecord | null>;
  putMember(m: MemberRecord): Promise<void>;
  /** True when the member was there. */
  removeMember(id: string): Promise<boolean>;
}

export class StoreError extends Error {
  constructor(
    message: string,
    readonly status = 0,
  ) {
    super(message);
    this.name = "StoreError";
  }
}

export type StoreConfig = { url: string; token: string };

/** Reads the database settings that the Vercel Marketplace integration adds. */
export function storeConfig(
  env: Record<string, string | undefined> = process.env,
): StoreConfig | null {
  const url = (env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL || "").trim();
  const token = (
    env.KV_REST_API_TOKEN ||
    env.UPSTASH_REDIS_REST_TOKEN ||
    ""
  ).trim();
  if (!url.startsWith("https://") || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

type Cmd = (string | number)[];
type Reply = { result?: unknown; error?: string };

async function post(
  cfg: StoreConfig,
  path: string,
  body: unknown,
): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(`${cfg.url}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
  } catch {
    throw new StoreError("Database could not be reached");
  }
  // Only the status: a body could echo stored data.
  if (!res.ok)
    throw new StoreError(`Database responded ${res.status}`, res.status);
  return res.json();
}

/** The REST API takes every argument as a string. */
const args = (cmd: Cmd) => cmd.map(String);

async function run(cfg: StoreConfig, cmd: Cmd): Promise<unknown> {
  const reply = (await post(cfg, "", args(cmd))) as Reply;
  if (reply.error) throw new StoreError("Database command failed");
  return reply.result;
}

async function pipeline(cfg: StoreConfig, cmds: Cmd[]): Promise<unknown[]> {
  if (cmds.length === 0) return [];
  const replies = (await post(cfg, "/pipeline", cmds.map(args))) as Reply[];
  if (!Array.isArray(replies) || replies.some((r) => r.error))
    throw new StoreError("Database command failed");
  return replies.map((r) => r.result);
}

const parse = <T>(raw: unknown): T | null => {
  if (typeof raw !== "string") return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

const isEntry = (e: unknown): e is DayEntry =>
  typeof e === "object" &&
  e !== null &&
  ((e as DayEntry).kind === "visit" || (e as DayEntry).kind === "block") &&
  typeof (e as DayEntry).start === "number" &&
  typeof (e as DayEntry).end === "number";

const isReview = (r: unknown): r is StoredReview =>
  typeof r === "object" &&
  r !== null &&
  typeof (r as StoredReview).id === "string" &&
  typeof (r as StoredReview).author === "string" &&
  typeof (r as StoredReview).body === "string" &&
  typeof (r as StoredReview).date === "string" &&
  typeof (r as StoredReview).rating === "number";

const isPromo = (p: unknown): p is StoredPromo =>
  typeof p === "object" &&
  p !== null &&
  typeof (p as StoredPromo).id === "string" &&
  typeof (p as StoredPromo).headline === "string" &&
  typeof (p as StoredPromo).starts === "string" &&
  typeof (p as StoredPromo).ends === "string";

const isPlan = (p: unknown): p is PlanRecord =>
  typeof p === "object" &&
  p !== null &&
  typeof (p as PlanRecord).id === "string" &&
  typeof (p as PlanRecord).firstDate === "string" &&
  typeof (p as PlanRecord).time === "string" &&
  typeof (p as PlanRecord).everyWeeks === "number" &&
  (p as PlanRecord).everyWeeks > 0 &&
  typeof (p as PlanRecord).heldMinutes === "number";

const isReminder = (r: unknown): r is ReminderRecord =>
  typeof r === "object" &&
  r !== null &&
  typeof (r as ReminderRecord).id === "string" &&
  typeof (r as ReminderRecord).phone === "string" &&
  typeof (r as ReminderRecord).due === "string" &&
  typeof (r as ReminderRecord).lastDate === "string";

const isGift = (g: unknown): g is GiftRecord =>
  typeof g === "object" &&
  g !== null &&
  typeof (g as GiftRecord).code === "string" &&
  typeof (g as GiftRecord).amount === "number" &&
  typeof (g as GiftRecord).balance === "number" &&
  Array.isArray((g as GiftRecord).uses);

const isMember = (m: unknown): m is MemberRecord =>
  typeof m === "object" &&
  m !== null &&
  typeof (m as MemberRecord).id === "string" &&
  typeof (m as MemberRecord).startDate === "string" &&
  typeof (m as MemberRecord).monthly === "number" &&
  Array.isArray((m as MemberRecord).visits) &&
  Array.isArray((m as MemberRecord).payments);

const isReferral = (r: unknown): r is ReferralRecord =>
  typeof r === "object" &&
  r !== null &&
  typeof (r as ReferralRecord).code === "string" &&
  typeof (r as ReferralRecord).phone === "string" &&
  typeof (r as ReferralRecord).credits === "number";

const secs = (ms: number) => Math.ceil(ms / 1000);

/** "2026-12-10" as a whole day number, for the date index. */
export const dayNumber = (date: string) =>
  Math.round(Date.parse(`${date}T00:00:00Z`) / 86_400_000);

const RELEASE =
  "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end";

export function redisStore(cfg: StoreConfig): Store {
  return {
    async activeDates(from, to) {
      const raw = await run(cfg, [
        "ZRANGE",
        "gg:dates",
        dayNumber(from),
        dayNumber(to),
        "BYSCORE",
      ]);
      return (Array.isArray(raw) ? raw : []).filter(
        (d): d is string => typeof d === "string",
      );
    },
    async days(dates) {
      if (dates.length === 0) return {};
      const results = await pipeline(
        cfg,
        dates.map((d) => ["HGETALL", `gg:day:${d}`]),
      );
      const out: Record<string, Record<string, DayEntry>> = {};
      dates.forEach((date, i) => {
        const flat = Array.isArray(results[i]) ? (results[i] as unknown[]) : [];
        const day: Record<string, DayEntry> = {};
        for (let j = 0; j + 1 < flat.length; j += 2) {
          const entry = parse<DayEntry>(flat[j + 1]);
          if (typeof flat[j] === "string" && isEntry(entry))
            day[flat[j] as string] = entry;
        }
        out[date] = day;
      });
      return out;
    },
    async putEntry(date, id, entry, expireAt) {
      await pipeline(cfg, [
        ["HSET", `gg:day:${date}`, id, JSON.stringify(entry)],
        ["EXPIREAT", `gg:day:${date}`, secs(expireAt)],
        ["ZADD", "gg:dates", dayNumber(date), date],
        // Forget dates whose details have expired.
        ["ZREMRANGEBYSCORE", "gg:dates", "-inf", `(${dayNumber(date) - 400}`],
      ]);
    },
    async removeEntry(date, id) {
      return Number(await run(cfg, ["HDEL", `gg:day:${date}`, id])) > 0;
    },
    async getVisit(id) {
      return parse<VisitRecord>(await run(cfg, ["GET", `gg:visit:${id}`]));
    },
    async getVisits(ids) {
      if (ids.length === 0) return [];
      const raw = await run(cfg, [
        "MGET",
        ...ids.map((id) => `gg:visit:${id}`),
      ]);
      return (Array.isArray(raw) ? raw : []).map((r) => parse<VisitRecord>(r));
    },
    async putVisit(v, expireAt) {
      await run(cfg, [
        "SET",
        `gg:visit:${v.id}`,
        JSON.stringify(v),
        "EXAT",
        secs(expireAt),
      ]);
    },
    async deleteVisit(id) {
      await run(cfg, ["DEL", `gg:visit:${id}`]);
    },
    async lock(name, ms) {
      const key = `gg:lock:${name}`;
      const token = randomBytes(12).toString("hex");
      const ok = await run(cfg, ["SET", key, token, "NX", "PX", ms]);
      if (ok !== "OK") return null;
      return async () => {
        await run(cfg, ["EVAL", RELEASE, 1, key, token]).catch(() => undefined);
      };
    },
    async hit(key, windowSeconds) {
      const count = Number(await run(cfg, ["INCR", `gg:rl:${key}`]));
      if (count === 1)
        await run(cfg, ["EXPIRE", `gg:rl:${key}`, windowSeconds]);
      return count;
    },
    async listReviews() {
      const flat = await run(cfg, ["HGETALL", "gg:reviews"]);
      const list = Array.isArray(flat) ? flat : [];
      const out: StoredReview[] = [];
      for (let j = 1; j < list.length; j += 2) {
        const r = parse<StoredReview>(list[j]);
        if (isReview(r)) out.push(r);
      }
      return out;
    },
    async putReview(r) {
      await run(cfg, ["HSET", "gg:reviews", r.id, JSON.stringify(r)]);
    },
    async removeReview(id) {
      return Number(await run(cfg, ["HDEL", "gg:reviews", id])) > 0;
    },
    async listPromos() {
      const flat = await run(cfg, ["HGETALL", "gg:promos"]);
      const list = Array.isArray(flat) ? flat : [];
      const out: StoredPromo[] = [];
      for (let j = 1; j < list.length; j += 2) {
        const p = parse<StoredPromo>(list[j]);
        if (isPromo(p)) out.push(p);
      }
      return out;
    },
    async putPromo(p) {
      await run(cfg, ["HSET", "gg:promos", p.id, JSON.stringify(p)]);
    },
    async removePromo(id) {
      return Number(await run(cfg, ["HDEL", "gg:promos", id])) > 0;
    },
    async listPlans() {
      const flat = await run(cfg, ["HGETALL", "gg:plans"]);
      const list = Array.isArray(flat) ? flat : [];
      const out: PlanRecord[] = [];
      for (let j = 1; j < list.length; j += 2) {
        const p = parse<PlanRecord>(list[j]);
        if (isPlan(p)) out.push(p);
      }
      return out;
    },
    async getPlan(id) {
      const p = parse<PlanRecord>(await run(cfg, ["HGET", "gg:plans", id]));
      return isPlan(p) ? p : null;
    },
    async putPlan(p) {
      await run(cfg, ["HSET", "gg:plans", p.id, JSON.stringify(p)]);
    },
    async removePlan(id) {
      return Number(await run(cfg, ["HDEL", "gg:plans", id])) > 0;
    },
    async listReferrals() {
      const flat = await run(cfg, ["HGETALL", "gg:refs"]);
      const list = Array.isArray(flat) ? flat : [];
      const out: ReferralRecord[] = [];
      for (let j = 1; j < list.length; j += 2) {
        const r = parse<ReferralRecord>(list[j]);
        if (isReferral(r)) out.push(r);
      }
      return out;
    },
    async getReferral(code) {
      const r = parse<ReferralRecord>(
        await run(cfg, ["HGET", "gg:refs", code]),
      );
      return isReferral(r) ? r : null;
    },
    async putReferral(r) {
      await run(cfg, ["HSET", "gg:refs", r.code, JSON.stringify(r)]);
    },
    async removeReferral(code) {
      return Number(await run(cfg, ["HDEL", "gg:refs", code])) > 0;
    },
    async listReminders() {
      const flat = await run(cfg, ["HGETALL", "gg:remind"]);
      const list = Array.isArray(flat) ? flat : [];
      const out: ReminderRecord[] = [];
      for (let j = 1; j < list.length; j += 2) {
        const r = parse<ReminderRecord>(list[j]);
        if (isReminder(r)) out.push(r);
      }
      return out;
    },
    async putReminder(r) {
      await run(cfg, ["HSET", "gg:remind", r.id, JSON.stringify(r)]);
    },
    async removeReminder(id) {
      return Number(await run(cfg, ["HDEL", "gg:remind", id])) > 0;
    },
    async listGifts() {
      const flat = await run(cfg, ["HGETALL", "gg:gifts"]);
      const list = Array.isArray(flat) ? flat : [];
      const out: GiftRecord[] = [];
      for (let j = 1; j < list.length; j += 2) {
        const g = parse<GiftRecord>(list[j]);
        if (isGift(g)) out.push(g);
      }
      return out;
    },
    async getGift(code) {
      const g = parse<GiftRecord>(await run(cfg, ["HGET", "gg:gifts", code]));
      return isGift(g) ? g : null;
    },
    async putGift(g) {
      await run(cfg, ["HSET", "gg:gifts", g.code, JSON.stringify(g)]);
    },
    async removeGift(code) {
      return Number(await run(cfg, ["HDEL", "gg:gifts", code])) > 0;
    },
    async listMembers() {
      const flat = await run(cfg, ["HGETALL", "gg:members"]);
      const list = Array.isArray(flat) ? flat : [];
      const out: MemberRecord[] = [];
      for (let j = 1; j < list.length; j += 2) {
        const m = parse<MemberRecord>(list[j]);
        if (isMember(m)) out.push(m);
      }
      return out;
    },
    async getMember(id) {
      const m = parse<MemberRecord>(await run(cfg, ["HGET", "gg:members", id]));
      return isMember(m) ? m : null;
    },
    async putMember(m) {
      await run(cfg, ["HSET", "gg:members", m.id, JSON.stringify(m)]);
    },
    async removeMember(id) {
      return Number(await run(cfg, ["HDEL", "gg:members", id])) > 0;
    },
  };
}

/** Same behaviour in memory: for tests and the preview. Expiry is ignored. */
export function memoryStore(): Store & {
  dump: () => {
    days: Map<string, Map<string, DayEntry>>;
    visits: Map<string, VisitRecord>;
  };
} {
  const days = new Map<string, Map<string, DayEntry>>();
  const visits = new Map<string, VisitRecord>();
  const locks = new Set<string>();
  const hits = new Map<string, number>();
  const reviews = new Map<string, StoredReview>();
  const promos = new Map<string, StoredPromo>();
  const plans = new Map<string, PlanRecord>();
  const reminders = new Map<string, ReminderRecord>();
  const referrals = new Map<string, ReferralRecord>();
  const gifts = new Map<string, GiftRecord>();
  const members = new Map<string, MemberRecord>();
  const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
  return {
    dump: () => ({ days, visits }),
    async activeDates(from, to) {
      return [...days.keys()].filter((d) => d >= from && d <= to).sort();
    },
    async days(dates) {
      return Object.fromEntries(
        dates.map((d) => [
          d,
          clone(Object.fromEntries(days.get(d) ?? new Map())),
        ]),
      );
    },
    async putEntry(date, id, entry) {
      if (!days.has(date)) days.set(date, new Map());
      days.get(date)!.set(id, clone(entry));
    },
    async removeEntry(date, id) {
      return days.get(date)?.delete(id) ?? false;
    },
    async getVisit(id) {
      const v = visits.get(id);
      return v ? clone(v) : null;
    },
    async getVisits(ids) {
      return ids.map((id) => (visits.has(id) ? clone(visits.get(id)!) : null));
    },
    async putVisit(v) {
      visits.set(v.id, clone(v));
    },
    async deleteVisit(id) {
      visits.delete(id);
    },
    async lock(name) {
      if (locks.has(name)) return null;
      locks.add(name);
      return async () => {
        locks.delete(name);
      };
    },
    async hit(key) {
      const n = (hits.get(key) ?? 0) + 1;
      hits.set(key, n);
      return n;
    },
    async listReviews() {
      return [...reviews.values()].map(clone);
    },
    async putReview(r) {
      reviews.set(r.id, clone(r));
    },
    async removeReview(id) {
      return reviews.delete(id);
    },
    async listPromos() {
      return [...promos.values()].map(clone);
    },
    async putPromo(p) {
      promos.set(p.id, clone(p));
    },
    async removePromo(id) {
      return promos.delete(id);
    },
    async listPlans() {
      return [...plans.values()].map(clone);
    },
    async getPlan(id) {
      const p = plans.get(id);
      return p ? clone(p) : null;
    },
    async putPlan(p) {
      plans.set(p.id, clone(p));
    },
    async removePlan(id) {
      return plans.delete(id);
    },
    async listReminders() {
      return [...reminders.values()].map(clone);
    },
    async listReferrals() {
      return [...referrals.values()].map(clone);
    },
    async getReferral(code) {
      const r = referrals.get(code);
      return r ? clone(r) : null;
    },
    async putReferral(r) {
      referrals.set(r.code, clone(r));
    },
    async removeReferral(code) {
      return referrals.delete(code);
    },
    async putReminder(r) {
      reminders.set(r.id, clone(r));
    },
    async removeReminder(id) {
      return reminders.delete(id);
    },
    async listGifts() {
      return [...gifts.values()].map(clone);
    },
    async getGift(code) {
      const g = gifts.get(code);
      return g ? clone(g) : null;
    },
    async putGift(g) {
      gifts.set(g.code, clone(g));
    },
    async removeGift(code) {
      return gifts.delete(code);
    },
    async listMembers() {
      return [...members.values()].map(clone);
    },
    async getMember(id) {
      const m = members.get(id);
      return m ? clone(m) : null;
    },
    async putMember(m) {
      members.set(m.id, clone(m));
    },
    async removeMember(id) {
      return members.delete(id);
    },
  };
}
