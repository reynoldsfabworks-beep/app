import { z } from "zod";
import { membership } from "@config/offers";
import {
  addDays,
  DATE_RE,
  formatDay,
  localParts,
  TIME_RE,
  zonedTimeToUtc,
} from "./booking";
import { dollars, getOffer, MIN_SQFT } from "./jobPrice";
import {
  earlyCancel,
  memberVisitDates,
  membershipMisfit,
  membershipMonthlyFor,
  membershipRows,
  nextDue,
  paidThrough,
  unpaidDues,
  type EarlyCancel,
} from "./membership";
import type { MemberRecord, MemberVisit, PlanRecord } from "./store";
import { dayBusy, planIdFor, settings, type Deps } from "./visits";

/**
 * Home care members on the owner page (/admin, Members tab). The owner adds
 * someone who called or texted to join; their visits go on the calendar as
 * plans that cost nothing each; the owner records each monthly payment, and
 * when someone stops, the early-cancel rule works out what they owe.
 * Nothing here charges anyone: members pay the owner directly.
 */

const phoneDigits = (v: string) => v.replace(/\D/g, "");

/** How a member said yes to the rules. A text is the best record. */
export const AGREED_WAYS = ["By text", "On paper", "In person"] as const;

/** How a payment was made, for the owner's records. */
export const PAY_WAYS = [
  "Cash",
  "Check",
  "Zelle",
  "Venmo",
  "Card",
  "Other",
] as const;

const realDate = (v: string) => DATE_RE.test(v) && !Number.isNaN(Date.parse(v));

/** What the owner enters to add a member. */
export const memberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter the member's name.")
    .max(100, "Keep the name under 100 characters."),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (v) => phoneDigits(v).length >= 10 && phoneDigits(v).length <= 11,
      "Enter a 10-digit phone number.",
    ),
  email: z
    .string()
    .trim()
    .max(200)
    .refine(
      (v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      "Check the email address, or leave it empty.",
    )
    .default(""),
  street: z
    .string()
    .trim()
    .min(1, "Enter the street address.")
    .max(200),
  city: z.string().trim().min(1, "Enter the city.").max(100),
  zip: z
    .string()
    .trim()
    .regex(/^\d{5}$/, "Enter the 5-digit ZIP code."),
  sqft: z.coerce
    .number()
    .int("Use whole square feet.")
    .min(MIN_SQFT, `Homes start at ${MIN_SQFT} square feet. Enter the home's square feet.`)
    .max(20000, "Check the square feet."),
  stories: z.coerce.number().int().min(1).max(3),
  visits: z.array(
    z.object({
      date: z.string().refine(realDate, "Pick the day of each first visit."),
      time: z
        .string()
        .regex(TIME_RE, "Pick the arrival time of each first visit."),
    }),
  ),
  agreed: z.enum(AGREED_WAYS, {
    error: "Say how they agreed to the membership rules.",
  }),
  notes: z
    .string()
    .trim()
    .max(500, "Keep the notes under 500 characters.")
    .default(""),
});

export type MemberInput = z.infer<typeof memberSchema>;

const MEMBER_ID = /^m_[0-9a-f]{20}$/;

const today = (deps: Deps) =>
  localParts(deps.now(), settings().timeZone).date;

/**
 * Adds a member and puts each kind of their visits on the calendar, from
 * its first day. `warnings` lists first visits that overlap something
 * already booked.
 */
export async function ownerAddMember(
  deps: Deps,
  input: MemberInput,
): Promise<
  { ok: true; id: string; warnings: string[] } | { ok: false; message: string }
> {
  if (!membership)
    return { ok: false, message: "The membership is turned off." };
  const misfit = membershipMisfit(input);
  if (misfit) return { ok: false, message: misfit };
  if (input.visits.length !== membership.visits.length)
    return {
      ok: false,
      message: "Pick the first day and time of each kind of visit.",
    };
  const b = settings();
  const now = today(deps);
  if (
    input.visits.some(
      (v) => v.date < addDays(now, -31) || v.date > addDays(now, 400),
    )
  )
    return {
      ok: false,
      message: "Pick first visit days from the last month to a year ahead.",
    };

  const rows = membershipRows(input.sqft, input.stories);
  const monthly = membershipMonthlyFor(input.sqft) ?? 0;
  const id = deps.newId("m");
  const customer = {
    name: input.name,
    phone: input.phone,
    email: input.email,
    street: input.street,
    city: input.city,
    zip: input.zip,
  };
  const visits: MemberVisit[] = rows.map((r, i) => ({
    offer: r.offer,
    label: r.label,
    everyWeeks: r.everyWeeks,
    firstDate: input.visits[i].date,
    time: input.visits[i].time,
    value: r.perVisit,
    planId: planIdFor(deps.newId("v")),
  }));

  const warnings: string[] = [];
  // Near the bottom of a size, plans can cost less than the membership.
  const planYear = rows.reduce((s, r) => s + r.year, 0);
  if (planYear < monthly * 12)
    warnings.push(
      `For this home, the same visits cost ${dollars(planYear)} a year on repeat plans, less than the membership's ${dollars(monthly * 12)}. Let them know, so they can choose.`,
    );
  for (const [i, v] of visits.entries()) {
    const start = zonedTimeToUtc(v.firstDate, v.time, b.timeZone);
    const end = start + (rows[i].minutes + b.bufferMinutes) * 60_000;
    const busy = await dayBusy(deps.store, v.firstDate);
    if (busy.some((x) => x.start < end && start < x.end))
      warnings.push(
        `The first ${rows[i].short} visit on ${formatDay(v.firstDate)} overlaps something already on your calendar.`,
      );
  }

  for (const [i, v] of visits.entries()) {
    const offer = getOffer(v.offer);
    const plan = offer?.plans?.find((p) => p.id === rows[i].plan);
    const record: PlanRecord = {
      id: v.planId,
      visitId: `v_${v.planId.slice(2)}`,
      offer: v.offer,
      name: offer?.name ?? v.label,
      size: `${input.sqft.toLocaleString("en-US")} sq ft, ${input.stories} ${input.stories === 1 ? "story" : "stories"}`,
      label: plan?.label ?? "",
      everyWeeks: v.everyWeeks,
      firstDate: v.firstDate,
      time: v.time,
      heldMinutes: rows[i].minutes + b.bufferMinutes,
      perVisit: 0,
      member: id,
      customer,
      notes: input.notes,
      createdAt: deps.now(),
    };
    await deps.store.putPlan(record);
  }

  await deps.store.putMember({
    id,
    ...customer,
    sqft: input.sqft,
    stories: input.stories,
    monthly,
    startDate: visits.map((v) => v.firstDate).sort()[0],
    visits,
    payments: [],
    agreed: input.agreed,
    notes: input.notes,
    createdAt: deps.now(),
  });
  return { ok: true, id, warnings };
}

/** A member as the owner page shows it. */
export type OwnerMember = {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  sqft: number;
  stories: number;
  monthly: number;
  agreed: string;
  notes: string;
  startDate: string;
  /** Newest first. */
  payments: MemberRecord["payments"];
  /** Payments due by today and not paid yet, oldest first. */
  unpaid: string[];
  /** What the next payment recorded pays for. */
  nextDue: string;
  /** Last day covered by payments, or null before the first one. */
  paidThrough: string | null;
  /** Each kind of visit and its next day. */
  visits: { label: string; first: string; time: string; next: string | null }[];
  /** What they would owe if they stopped today. */
  ifStopped: EarlyCancel;
  stopped?: { date: string; owed: number };
};

/** Every member: active ones by start date, then stopped ones, newest first. */
export async function ownerMembers(deps: Deps): Promise<OwnerMember[]> {
  const now = today(deps);
  const all = await deps.store.listMembers();
  const active = all
    .filter((m) => !m.stopped)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const stopped = all
    .filter((m) => m.stopped)
    .sort((a, b) => b.stopped!.date.localeCompare(a.stopped!.date));
  return [...active, ...stopped].map((m) => ({
    id: m.id,
    name: m.name,
    phone: m.phone,
    email: m.email,
    address: `${m.street}, ${m.city} ${m.zip}`,
    sqft: m.sqft,
    stories: m.stories,
    monthly: m.monthly,
    agreed: m.agreed,
    notes: m.notes,
    startDate: m.startDate,
    payments: [...m.payments].reverse(),
    unpaid: m.stopped ? [] : unpaidDues(m, now),
    nextDue: nextDue(m),
    paidThrough: paidThrough(m),
    visits: m.visits.map((v) => ({
      label: v.label,
      first: v.firstDate,
      time: v.time,
      next: m.stopped
        ? null
        : (memberVisitDates(v, now, addDays(now, 400))[0] ?? null),
    })),
    ifStopped: earlyCancel(m, now),
    ...(m.stopped ? { stopped: m.stopped } : {}),
  }));
}

async function activeMember(deps: Deps, id: string) {
  if (!MEMBER_ID.test(id)) return null;
  const m = await deps.store.getMember(id);
  return m && !m.stopped ? m : null;
}

const cents = (n: number) => Math.round(n * 100) / 100;

/** Records a monthly payment against the oldest one not paid yet. */
export async function ownerMemberPaid(
  deps: Deps,
  input: { id?: unknown; amount?: unknown; date?: unknown; how?: unknown },
): Promise<
  { ok: true; due: string; amount: number } | { ok: false; message: string }
> {
  const m = await activeMember(deps, String(input.id ?? ""));
  if (!m) return { ok: false, message: "That member was not found." };
  const amount = cents(Number(input.amount));
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000)
    return { ok: false, message: "Enter the dollars paid." };
  const date = String(input.date ?? "");
  if (!realDate(date) || date > addDays(today(deps), 1))
    return { ok: false, message: "Pick the day they paid." };
  const how = String(input.how ?? "");
  if (!(PAY_WAYS as readonly string[]).includes(how))
    return { ok: false, message: "Pick how they paid." };
  const due = nextDue(m);
  m.payments.push({ due, amount, date, how });
  await deps.store.putMember(m);
  return { ok: true, due, amount };
}

/** Takes off the last payment recorded, for a mistake. */
export async function ownerMemberUndoPaid(
  deps: Deps,
  id: string,
): Promise<{ ok: boolean }> {
  const m = await activeMember(deps, id);
  if (!m || m.payments.length === 0) return { ok: false };
  m.payments.pop();
  await deps.store.putMember(m);
  return { ok: true };
}

/**
 * A member stops: their visits come off the calendar, and the record keeps
 * the day and what they owe under the early-cancel rule (the owner can
 * change the amount if a visit was skipped or moved).
 */
export async function ownerStopMember(
  deps: Deps,
  input: { id?: unknown; owed?: unknown },
): Promise<{ ok: true; owed: number } | { ok: false; message: string }> {
  const m = await activeMember(deps, String(input.id ?? ""));
  if (!m) return { ok: false, message: "That member was not found." };
  const owed = cents(Number(input.owed ?? 0));
  if (!Number.isFinite(owed) || owed < 0 || owed > 100_000)
    return { ok: false, message: "Enter what they owe, or 0." };
  for (const v of m.visits) await deps.store.removePlan(v.planId);
  m.stopped = { date: today(deps), owed };
  await deps.store.putMember(m);
  return { ok: true, owed };
}

/** Deletes a member's record (and any visits still on the calendar). */
export async function ownerRemoveMember(
  deps: Deps,
  id: string,
): Promise<{ ok: boolean }> {
  if (!MEMBER_ID.test(id)) return { ok: false };
  const m = await deps.store.getMember(id);
  if (!m) return { ok: false };
  for (const v of m.visits) await deps.store.removePlan(v.planId);
  return { ok: await deps.store.removeMember(id) };
}
