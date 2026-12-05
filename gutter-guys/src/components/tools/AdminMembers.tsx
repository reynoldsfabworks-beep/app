"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { business } from "@config/business";
import { membership } from "@config/offers";
import { addDays, formatDay, localParts } from "@/lib/booking";
import { dollars, MIN_SQFT } from "@/lib/jobPrice";
import {
  earlyCancel,
  membershipMaxSqft,
  membershipMonthlyFor,
  membershipPrices,
  membershipRows,
} from "@/lib/membership";
import type { OwnerMember } from "@/lib/members";
import {
  memberPaymentText,
  memberReceiptText,
  memberStopText,
  memberWelcomeText,
  shortDate,
  smsHref,
  telOf,
} from "@/lib/ownerTexts";
import {
  cardClass,
  inputClass,
  navyButton,
  outlineButton,
  ownerApi,
} from "./ownerUi";

/** Same lists as src/lib/members.ts (kept here so the page stays small). */
const AGREED_WAYS = ["By text", "On paper", "In person"] as const;
const PAY_WAYS = ["Cash", "Check", "Zelle", "Venmo", "Card", "Other"] as const;

const tz = () => business.booking?.timeZone ?? "America/Los_Angeles";
const todayLocal = () => localParts(Date.now(), tz()).date;
const startTimes = () => business.booking?.startTimes ?? ["08:30"];

/** "8:30 am" from "08:30". */
const clock = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 === 0 ? 12 : h % 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
};

const money = (n: number) =>
  Number.isInteger(n) ? dollars(n) : `$${n.toFixed(2)}`;

const rulesLink = () => `${window.location.origin}/membership`;

/** A made-up member for the preview, three weeks in, first month paid. */
function sampleMember(): OwnerMember {
  const today = todayLocal();
  const start = addDays(today, -20);
  const rows = membershipRows();
  const visits = rows.map((r, i) => ({
    offer: r.offer,
    label: r.label,
    everyWeeks: r.everyWeeks,
    firstDate: i === rows.length - 1 ? start : addDays(today, 30 + i * 40),
    time: "08:30",
    value: r.perVisit,
    planId: `sample-${i}`,
  }));
  const payments = [
    {
      due: start,
      amount: membershipMonthlyFor(1800) ?? 0,
      date: start,
      how: "Cash",
    },
  ];
  return {
    id: "sample-member",
    name: "Member Customer",
    phone: "(510) 555-0104",
    email: "",
    address: "7 Sample Way, Newark, CA 94560",
    sqft: 1800,
    stories: 1,
    monthly: membershipMonthlyFor(1800) ?? 0,
    agreed: "By text",
    notes: "Trash pickup is Tuesday.",
    startDate: start,
    payments,
    unpaid: [],
    nextDue: addDays(start, 30),
    paidThrough: addDays(start, 29),
    visits: visits.map((v) => ({
      label: v.label,
      first: v.firstDate,
      time: v.time,
      next: v.firstDate > today ? v.firstDate : addDays(start, 28),
    })),
    ifStopped: earlyCancel({ startDate: start, payments, visits }, today),
  };
}

/**
 * Home care members on the owner page: add someone who called or texted to
 * join (their visits go on the calendar), see who has paid this month,
 * record payments, text a reminder or receipt, and stop a membership with
 * the early-cancel amount worked out. In `demo` mode nothing is saved.
 */
export function AdminMembers({
  demo = false,
  onSignedOut,
}: {
  demo?: boolean;
  onSignedOut: () => void;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [members, setMembers] = useState<OwnerMember[] | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState<OwnerMember | null>(null);
  // The home in the add form, to show its price as it is typed.
  const [home, setHome] = useState({ sqft: 0, stories: 1 });

  /** Loads the list; returns it, or null when it could not be loaded. */
  const load = useCallback(async (): Promise<OwnerMember[] | null> => {
    if (demo) {
      setMembers((m) => m ?? [sampleMember()]);
      return null;
    }
    const r = await ownerApi<{ members?: OwnerMember[] }>("members");
    if (r.status === 401) {
      onSignedOut();
      return null;
    }
    if (!r.body.ok || !r.body.members) {
      setMessage("Your members could not be loaded. Try again in a minute.");
      setMembers((prev) => prev ?? []);
      return null;
    }
    setMembers(r.body.members);
    return r.body.members;
  }, [demo, onSignedOut]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads data once on mount
    void load();
  }, [load]);

  if (!membership) return null;
  const kinds = membership.visits;

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const text = (k: string) => String(data.get(k) ?? "");
    const payload = {
      name: text("name"),
      phone: text("phone"),
      email: text("email"),
      street: text("street"),
      city: text("city"),
      zip: text("zip"),
      sqft: Number(text("sqft")),
      stories: Number(text("stories")),
      visits: kinds.map((_, i) => ({
        date: text(`visit-${i}-date`),
        time: text(`visit-${i}-time`),
      })),
      agreed: text("agreed"),
      notes: text("notes"),
    };
    setError("");
    if (demo) {
      setMessage("Preview only: the member was not saved.");
      form.reset();
      setHome({ sqft: 0, stories: 1 });
      return;
    }
    setBusy(true);
    const r = await ownerApi<{ id?: string; warnings?: string[] }>(
      "addMember",
      payload,
    );
    setBusy(false);
    if (r.status === 401) return onSignedOut();
    if (!r.body.ok || !r.body.id) {
      setError(
        r.body.message ??
          "The member could not be saved. Check your connection and try again.",
      );
      return;
    }
    form.reset();
    setHome({ sqft: 0, stories: 1 });
    const warnings = r.body.warnings ?? [];
    setMessage(
      [
        `Added ${payload.name}. Their visits are on your calendar.`,
        ...warnings,
      ].join(" "),
    );
    const list = await load();
    setAdded(list?.find((m) => m.id === r.body.id) ?? null);
  }

  async function act(
    action: string,
    payload: Record<string, unknown>,
    done: (body: Record<string, unknown>) => string,
  ) {
    if (demo) return setMessage("Preview only: nothing was saved.");
    const r = await ownerApi<Record<string, unknown>>(action, payload);
    if (r.status === 401) return onSignedOut();
    setMessage(
      r.body.ok
        ? done(r.body)
        : (r.body.message ?? "That could not be saved. Try again."),
    );
    await load();
  }

  const active = (members ?? []).filter((m) => !m.stopped);
  const past = (members ?? []).filter((m) => m.stopped);
  const behind = active.filter((m) => m.unpaid.length > 0);
  const monthly = active.reduce((s, m) => s + m.monthly, 0);

  return (
    <div className="grid gap-6">
      <p className="min-h-6 font-semibold" role="status">
        {message}
      </p>

      <section aria-labelledby={id("list")} className={cardClass}>
        <h2 id={id("list")} className="text-2xl">
          Members ({active.length})
        </h2>
        {members === null ? (
          <p className="mt-4" role="status">
            Loading…
          </p>
        ) : active.length === 0 ? (
          <p className="mt-2">
            No members yet. When someone calls or texts to join, add them
            below.
          </p>
        ) : (
          <>
            <p className="mt-2 text-lg">
              {behind.length === 0
                ? "Everyone has paid for this month."
                : `${active.length - behind.length} of ${active.length} paid up. Not paid yet: ${behind.map((m) => m.name).join(", ")}.`}{" "}
              Together they pay {dollars(monthly)} a month.
            </p>
            <ul className="mt-4 grid gap-4">
              {active.map((m) => (
                <MemberItem
                  key={m.id}
                  m={m}
                  onPay={(amount, date, how) =>
                    act("memberPaid", { id: m.id, amount, date, how }, (b) =>
                      `Recorded ${money(Number(b.amount))} from ${m.name} for the month starting ${shortDate(String(b.due))}.`,
                    )
                  }
                  onUndo={() =>
                    act("memberUndoPaid", { id: m.id }, () =>
                      `Took off ${m.name}'s last payment.`,
                    )
                  }
                  onStop={(owed) =>
                    act("stopMember", { id: m.id, owed }, (b) =>
                      Number(b.owed) > 0
                        ? `Stopped ${m.name}'s membership. They owe ${money(Number(b.owed))}. Their visits are off your calendar.`
                        : `Stopped ${m.name}'s membership. Nothing more is owed. Their visits are off your calendar.`,
                    )
                  }
                />
              ))}
            </ul>
          </>
        )}
      </section>

      {added ? (
        <section
          aria-labelledby={id("added")}
          className={`${cardClass} border-2 border-navy`}
        >
          <h2 id={id("added")} className="text-2xl">
            {added.name} is a member
          </h2>
          <p className="mt-2">
            Text them the welcome note with their first visit days and the
            rules. It asks them to reply YES, so you have their OK in writing.
          </p>
          <p className="mt-4">
            <a
              href={smsHref(
                added.phone,
                memberWelcomeText({
                  name: added.name,
                  monthly: added.monthly,
                  visits: added.visits,
                  link: rulesLink(),
                }),
              )}
              className={navyButton}
            >
              Text the welcome note
            </a>
          </p>
        </section>
      ) : null}

      <details className={cardClass}>
        <summary className="cursor-pointer font-display text-2xl">
          Add a member
        </summary>
        <form onSubmit={add} className="mt-4" aria-label="Add a member">
          <p className="text-muted">
            For someone who called or texted to join. Read them the rules (or
            text them the membership page) first. It costs{" "}
            {membershipPrices()}, for homes up to{" "}
            {membership.maxStories}{" "}
            {membership.maxStories === 1 ? "story" : "stories"}. Their visits
            go on your calendar from the days you pick, and the first monthly
            payment is due on the earliest one.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field id={id("name")} name="name" label="Name" max={100} />
            <Field
              id={id("phone")}
              name="phone"
              label="Phone"
              type="tel"
              max={30}
            />
            <Field
              id={id("email")}
              name="email"
              label="Email"
              type="email"
              max={200}
              optional
            />
            <Field
              id={id("street")}
              name="street"
              label="Street address"
              max={200}
            />
            <Field id={id("city")} name="city" label="City" max={100} />
            <Field
              id={id("zip")}
              name="zip"
              label="ZIP code"
              max={5}
              inputMode="numeric"
              pattern="\d{5}"
            />
            <div>
              <label htmlFor={id("sqft")} className="font-semibold">
                Square feet
              </label>
              <input
                id={id("sqft")}
                name="sqft"
                type="number"
                inputMode="numeric"
                min={MIN_SQFT}
                max={membershipMaxSqft()}
                step={1}
                required
                aria-describedby={id("price")}
                onChange={(e) =>
                  setHome((h) => ({ ...h, sqft: Number(e.target.value) || 0 }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={id("stories")} className="font-semibold">
                Stories
              </label>
              <select
                id={id("stories")}
                name="stories"
                required
                onChange={(e) =>
                  setHome((h) => ({ ...h, stories: Number(e.target.value) }))
                }
                className={inputClass}
              >
                {Array.from({ length: membership.maxStories }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <HomePrice id={id("price")} sqft={home.sqft} stories={home.stories} />

          <h3 className="mt-6 text-xl">First visit of each kind</h3>
          <p className="mt-1 text-muted">
            Trash cans on or after pickup day. Spread gutters and windows
            through the year.
          </p>
          <div className="mt-3 grid gap-4">
            {kinds.map((k, i) => (
              <fieldset
                key={k.offer}
                className="rounded-lg border-2 border-line p-4"
              >
                <legend className="px-1 font-semibold">{k.label}</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={id(`v${i}-date`)}
                      className="font-semibold"
                    >
                      First day
                    </label>
                    <input
                      id={id(`v${i}-date`)}
                      name={`visit-${i}-date`}
                      type="date"
                      required
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={id(`v${i}-time`)}
                      className="font-semibold"
                    >
                      Arrival window starts
                    </label>
                    <select
                      id={id(`v${i}-time`)}
                      name={`visit-${i}-time`}
                      required
                      defaultValue={
                        startTimes().includes("08:30")
                          ? "08:30"
                          : startTimes()[0]
                      }
                      className={inputClass}
                    >
                      {startTimes().map((t) => (
                        <option key={t} value={t}>
                          {clock(t)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </fieldset>
            ))}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={id("agreed")} className="font-semibold">
                How they agreed to the rules
              </label>
              <select
                id={id("agreed")}
                name="agreed"
                required
                defaultValue="By text"
                className={inputClass}
              >
                {AGREED_WAYS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
            <Field
              id={id("notes")}
              name="notes"
              label="Notes"
              max={500}
              optional
            />
          </div>
          {error ? (
            <p className="mt-3 font-semibold text-red-800" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={busy}
            className={`${navyButton} mt-5`}
          >
            {busy ? "Saving…" : "Add member"}
          </button>
        </form>
      </details>

      {past.length > 0 ? (
        <section aria-labelledby={id("past")} className={cardClass}>
          <h2 id={id("past")} className="text-2xl">
            Past members ({past.length})
          </h2>
          <p className="mt-2 text-muted">
            Kept as a record of their payments. Delete one once you no longer
            need it for your books.
          </p>
          <ul className="mt-4 grid gap-4">
            {past.map((m) => (
              <PastMember
                key={m.id}
                m={m}
                onRemove={() => {
                  if (
                    !window.confirm(
                      `Delete ${m.name}'s membership record and payment history? This can't be undone.`,
                    )
                  )
                    return;
                  void act("removeMember", { id: m.id }, () =>
                    `Deleted ${m.name}'s record.`,
                  );
                }}
              />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function Field({
  id,
  name,
  label,
  type = "text",
  max,
  optional = false,
  inputMode,
  pattern,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  max: number;
  optional?: boolean;
  inputMode?: "numeric";
  pattern?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {label}
        {optional ? (
          <span className="font-normal text-steel"> (optional)</span>
        ) : null}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete="off"
        required={!optional}
        maxLength={max}
        inputMode={inputMode}
        pattern={pattern}
        className={inputClass}
      />
    </div>
  );
}

function MemberItem({
  m,
  onPay,
  onUndo,
  onStop,
}: {
  m: OwnerMember;
  onPay: (amount: number, date: string, how: string) => Promise<void>;
  onUndo: () => Promise<void>;
  onStop: (owed: number) => Promise<void>;
}) {
  const uid = useId();
  const [busy, setBusy] = useState(false);
  const [stopping, setStopping] = useState(false);
  const today = todayLocal();
  const tel = telOf(m.phone);
  const last = m.payments[0];
  const ec = m.ifStopped;
  const status =
    m.unpaid.length > 0
      ? `Not paid: ${money(m.monthly * m.unpaid.length)} (${m.unpaid.map(shortDate).join(", ")})`
      : m.startDate > today
        ? `Starts ${shortDate(m.startDate)}`
        : m.paidThrough
          ? `Paid through ${shortDate(m.paidThrough)}`
          : "Paid up";
  return (
    <li className="rounded-lg border-2 border-line p-4">
      <p className="font-display text-lg">
        {m.name}{" "}
        <span className="font-sans text-base font-semibold">
          · {status}
        </span>
      </p>
      <p className="mt-1">
        {dollars(m.monthly)} a month since {formatDay(m.startDate)} ·{" "}
        {m.sqft.toLocaleString("en-US")} sq ft, {m.stories}{" "}
        {m.stories === 1 ? "story" : "stories"} · Agreed{" "}
        {m.agreed.toLowerCase()}
      </p>
      <p className="mt-1">{m.address}</p>
      {m.notes ? <p className="mt-1 text-muted">Notes: {m.notes}</p> : null}
      <ul className="mt-2 list-disc pl-6">
        {m.visits.map((v) => (
          <li key={v.label}>
            {v.label}: {v.next ? `next ${formatDay(v.next)}` : "none ahead"}
          </li>
        ))}
      </ul>
      {m.payments.length > 0 ? (
        <p className="mt-2 text-muted">
          Payments:{" "}
          {m.payments
            .slice(0, 6)
            .map(
              (p) =>
                `${money(p.amount)} for ${shortDate(p.due)} (${p.how.toLowerCase()}, ${shortDate(p.date)})`,
            )
            .join("; ")}
          {m.payments.length > 6 ? `; and ${m.payments.length - 6} more` : ""}
        </p>
      ) : null}
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        <a href={`tel:${tel}`} className="font-semibold underline">
          Call {m.phone}
        </a>
        <a href={`sms:${tel}`} className="font-semibold underline">
          Text
        </a>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.address)}`}
          className="font-semibold underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Map<span className="sr-only"> (opens in a new tab)</span>
        </a>
        {m.unpaid.length > 0 ? (
          <a
            href={smsHref(
              m.phone,
              memberPaymentText({
                name: m.name,
                monthly: m.monthly,
                dues: m.unpaid,
              }),
            )}
            className="font-semibold underline"
          >
            Payment reminder text
          </a>
        ) : null}
        {last ? (
          <a
            href={smsHref(
              m.phone,
              memberReceiptText({ name: m.name, ...last }),
            )}
            className="font-semibold underline"
          >
            Receipt text
          </a>
        ) : null}
        <a
          href={smsHref(
            m.phone,
            memberWelcomeText({
              name: m.name,
              monthly: m.monthly,
              visits: m.visits,
              link: rulesLink(),
            }),
          )}
          className="font-semibold underline"
        >
          Welcome text
        </a>
        {m.email ? (
          <a href={`mailto:${m.email}`} className="font-semibold underline">
            Email
          </a>
        ) : null}
      </p>

      <form
        className="mt-4 flex flex-wrap items-end gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          setBusy(true);
          await onPay(
            Number(f.get("amount") ?? 0),
            String(f.get("date") ?? ""),
            String(f.get("how") ?? ""),
          );
          setBusy(false);
        }}
      >
        <div>
          <label htmlFor={`${uid}-amount`} className="font-semibold">
            Paid ($) for {shortDate(m.nextDue)}
          </label>
          <input
            id={`${uid}-amount`}
            name="amount"
            type="number"
            inputMode="decimal"
            min={0.01}
            step={0.01}
            required
            defaultValue={m.monthly}
            className={`${inputClass} max-w-40`}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-date`} className="font-semibold">
            Day paid
          </label>
          <input
            id={`${uid}-date`}
            name="date"
            type="date"
            required
            defaultValue={today}
            className={`${inputClass} max-w-48`}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-how`} className="font-semibold">
            How
          </label>
          <select
            id={`${uid}-how`}
            name="how"
            required
            defaultValue="Cash"
            className={`${inputClass} max-w-40`}
          >
            {PAY_WAYS.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" disabled={busy} className={navyButton}>
          Record payment<span className="sr-only"> from {m.name}</span>
        </button>
      </form>
      {last ? (
        <button
          type="button"
          onClick={() => {
            if (
              window.confirm(
                `Take off ${m.name}'s last payment (${money(last.amount)} on ${shortDate(last.date)})? Only do this to fix a mistake.`,
              )
            )
              void onUndo();
          }}
          className="mt-3 font-semibold underline"
        >
          Undo last payment<span className="sr-only"> from {m.name}</span>
        </button>
      ) : null}

      {stopping ? (
        <form
          className="mt-4 rounded-lg border-2 border-red-700 bg-red-50 p-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            setBusy(true);
            await onStop(Number(f.get("owed") ?? 0));
            setBusy(false);
            setStopping(false);
          }}
        >
          <p className="font-semibold text-red-900">
            Stop {m.name}&apos;s membership today?
          </p>
          {ec.firstYear ? (
            <>
              <p className="mt-2">
                They are in their first 12 months, so the early-cancel rule
                applies. Visits on the calendar so far, at plan prices:
              </p>
              <ul className="mt-2 list-disc pl-6">
                {ec.lines
                  .filter((l) => l.count > 0)
                  .map((l) => (
                    <li key={l.label}>
                      {l.label}: {l.count} × {dollars(l.each)} ={" "}
                      {dollars(l.total)}
                    </li>
                  ))}
              </ul>
              <p className="mt-2">
                Worth {money(ec.worth)} on plans. They paid {money(ec.paid)}.{" "}
                {ec.owed > 0
                  ? `They owe ${money(ec.owed)}.`
                  : "Nothing more is owed."}
              </p>
            </>
          ) : (
            <p className="mt-2">
              They are past their first 12 months, so nothing more is owed.
            </p>
          )}
          <div className="mt-3">
            <label htmlFor={`${uid}-owed`} className="font-semibold">
              What they owe ($)
            </label>
            <p className="text-muted" id={`${uid}-owed-hint`}>
              Change it if a visit above was skipped or did not happen.
            </p>
            <input
              id={`${uid}-owed`}
              name="owed"
              type="number"
              inputMode="decimal"
              min={0}
              step={0.01}
              required
              defaultValue={ec.owed}
              aria-describedby={`${uid}-owed-hint`}
              className={`${inputClass} max-w-40`}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-12 items-center rounded-lg bg-red-800 px-5 font-semibold text-white hover:bg-red-900 disabled:opacity-70"
            >
              {busy ? "Stopping…" : "Yes, stop membership"}
            </button>
            <button
              type="button"
              onClick={() => setStopping(false)}
              className={outlineButton}
            >
              No, keep it
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setStopping(true)}
          className={`${outlineButton} mt-4 ml-0 block`}
        >
          Stop membership<span className="sr-only"> for {m.name}</span>
        </button>
      )}
    </li>
  );
}

function PastMember({ m, onRemove }: { m: OwnerMember; onRemove: () => void }) {
  const paid = m.payments.reduce((s, p) => s + p.amount, 0);
  const owed = m.stopped?.owed ?? 0;
  return (
    <li className="rounded-lg border-2 border-line p-4">
      <p className="font-semibold">
        {m.name} · Stopped {m.stopped ? formatDay(m.stopped.date) : ""}
      </p>
      <p className="mt-1">
        Member from {formatDay(m.startDate)}. Paid {money(paid)} in all
        {owed > 0 ? `; owed ${money(owed)} when they stopped` : ""}.
      </p>
      <p className="mt-1">
        {m.phone} · {m.address}
      </p>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        <a
          href={smsHref(m.phone, memberStopText({ name: m.name, owed }))}
          className="font-semibold underline"
        >
          Text that it&apos;s stopped
        </a>
        <button
          type="button"
          onClick={onRemove}
          className="font-semibold text-red-800 underline"
        >
          Delete record<span className="sr-only"> for {m.name}</span>
        </button>
      </p>
    </li>
  );
}

/** This home's monthly price, and what the same visits cost on plans. */
function HomePrice({
  id,
  sqft,
  stories,
}: {
  id: string;
  sqft: number;
  stories: number;
}) {
  const monthly = sqft >= MIN_SQFT ? membershipMonthlyFor(sqft) : null;
  const planYear =
    monthly === null
      ? 0
      : membershipRows(sqft, stories).reduce((s, r) => s + r.year, 0);
  return (
    <p id={id} className="mt-4 font-semibold">
      {sqft < MIN_SQFT
        ? "Enter the square feet to see this home's price."
        : monthly === null
          ? `Homes over ${membershipMaxSqft().toLocaleString("en-US")} sq ft don't fit a membership price. Offer repeat plans instead.`
          : `This home pays ${dollars(monthly)} a month (${dollars(monthly * 12)} a year). The same visits on repeat plans cost ${dollars(planYear)} a year${
              planYear < monthly * 12
                ? ", less than the membership. Let them know, so they can choose."
                : "."
            }`}
    </p>
  );
}
