"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { business } from "@config/business";
import { membership, offers, referral } from "@config/offers";
import { addDays, formatDay, formatMonth, localParts } from "@/lib/booking";
import { dollars } from "@/lib/jobPrice";
import {
  dueAgainText,
  jobDoneText,
  onMyWayText,
  reminderText,
  reviewText,
  routeUrl,
  smsHref,
  telOf,
} from "@/lib/ownerTexts";
import type {
  MemberPitch,
  OwnerBlock,
  OwnerCalendar,
  OwnerDay,
  OwnerMonth,
  OwnerPlan,
  OwnerReminder,
  OwnerRepeat,
  OwnerVisit,
} from "@/lib/visits";
import type { OwnerReferral } from "@/lib/referrals";
import { AdminGifts } from "./AdminGifts";
import { AdminMembers } from "./AdminMembers";
import { AdminPromos } from "./AdminPromos";
import { AdminReviews } from "./AdminReviews";
import {
  cardClass,
  inputClass,
  navyButton,
  outlineButton,
  ownerApi,
} from "./ownerUi";

/**
 * Times for blocking part of a day, every half hour: "From" runs 5 am to
 * 11:30 pm and "Until" 5:30 am to midnight ("24:00"), matching the booking
 * hours (arrival windows start 5 am to 10 pm).
 */
const halfHours = (fromMinutes: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const m = fromMinutes + i * 30;
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  });
const FROM_TIMES = halfHours(5 * 60, 38);
const UNTIL_TIMES = halfHours(5 * 60 + 30, 38);
const timeLabel = (t: string) => {
  if (t === "24:00") return "midnight";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 === 0 ? 12 : h % 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
};

type Phase = "checking" | "signed-out" | "ready" | "not-set-up";
type View = "calendar" | "members" | "reviews" | "gifts" | "promos";

const tz = () => business.booking?.timeZone ?? "America/Los_Angeles";
const todayLocal = () => localParts(Date.now(), tz()).date;

/** Made-up visits for the preview, a few days from now. */
function sample(): OwnerCalendar {
  const today = todayLocal();
  const d = (n: number) => addDays(today, n);
  const visit = (
    n: number,
    when: string,
    extra: Partial<OwnerVisit>,
  ): OwnerVisit => ({
    kind: "visit",
    id: `sample-${n}-${when}`,
    date: d(n),
    start: 0,
    when,
    name: "Sample Customer",
    phone: "(510) 555-0100",
    email: "",
    address: "123 Sample St, Fremont, CA 94536",
    services: ["Gutter Cleaning"],
    notes: "",
    bookedAt: 0,
    ...extra,
  });
  const block = (n: number, when: string, note: string): OwnerBlock => ({
    kind: "block",
    id: `sample-block-${n}`,
    date: d(n),
    start: 0,
    when,
    note,
  });
  const sampleJob = (n: number, when: string): OwnerVisit =>
    visit(n, when, {
      services: ["Gutter cleaning"],
      notes: "Side gate code 1234. Dog in the back yard.",
      job: {
        name: "Gutter cleaning",
        size: "2,000 sq ft, 2 stories",
        lines: [
          "Gutter cleaning",
          "Downspout flushing (4 downspouts)",
          "Roof-edge debris removal",
          "Rainy-season package, 10% off",
        ],
        total: 342,
        tripFee: 0,
        length: "2 hours 45 minutes",
        plan: "Twice a year, spring and fall",
        prep: "Please unlock any side gates and keep pets inside while we work.",
      },
    });
  const repeat: OwnerRepeat = {
    kind: "repeat",
    id: "sample-plan",
    date: d(3),
    start: 0,
    when: "8 to 10 am",
    name: "Plan Customer",
    phone: "(510) 555-0101",
    address: "9 Example Ct, Union City, CA 94587",
    plan: "Trash can cleaning, every 4 weeks",
    total: 35,
    job: "Trash can cleaning",
  };
  const memberVisit: OwnerRepeat = {
    kind: "repeat",
    id: "sample-member",
    date: d(3),
    start: 1,
    when: "10 am to 12 pm",
    name: "Member Customer",
    phone: "(510) 555-0104",
    address: "7 Sample Way, Newark, CA 94560",
    plan: "Member: Trash can cleaning, up to 3 cans, every 4 weeks",
    total: 0,
    member: { due: membership?.sizes[0]?.monthly ?? 0 },
    job: "Trash can cleaning",
  };
  const days: OwnerDay[] = [
    {
      date: d(1),
      day: formatDay(d(1)),
      items: [
        sampleJob(1, "9 to 11 am"),
        visit(1, "1 to 3 pm", {
          name: "Another Sample",
          address: "45 Example Ave, Newark, CA 94560",
          services: ["Handyman Work"],
          notes: "Gate opener stopped working.",
        }),
      ],
    },
    {
      date: d(2),
      day: formatDay(d(2)),
      items: [block(2, "All day", "Day off")],
    },
    {
      date: d(3),
      day: formatDay(d(3)),
      items: membership ? [repeat, memberVisit] : [repeat],
    },
    {
      date: d(4),
      day: formatDay(d(4)),
      items: [
        block(4, "8 am to 12 pm", "Job booked by phone"),
        visit(4, "2 to 4 pm", { services: ["Gutter Repair"] }),
      ],
    },
  ];
  const recent = [
    { ...sampleJob(-2, "10 am to 12 pm"), name: "Past Customer", date: d(-2) },
  ];
  const plans: OwnerPlan[] = [
    {
      id: "sample-plan",
      name: "Trash can cleaning",
      label: "Every 4 weeks",
      customer: "Plan Customer",
      phone: "(510) 555-0101",
      address: "9 Example Ct, Union City, CA 94587",
      perVisit: 35,
      since: formatDay(d(-25)),
      notes: [],
    },
  ];
  const dueAgain: OwnerReminder[] = [
    {
      id: "sample-remind",
      name: "Window Customer",
      phone: "(510) 555-0102",
      job: "Window cleaning",
      lastDay: formatDay(d(-170)),
      dueMonth: formatMonth(d(10)),
      bookUrl: `${window.location.origin}/book?offer=window-cleaning`,
    },
  ];
  const referrals: OwnerReferral[] = [
    {
      code: `r_${"0".repeat(20)}`,
      name: "Referral Customer",
      phone: "(510) 555-0103",
      credits: 1,
      friends: 1,
    },
  ];
  const month: OwnerMonth = {
    label: formatMonth(today),
    jobs: 3,
    booked: 742,
    plansMonthly: 38,
    members: membership ? 1 : 0,
    membersMonthly: membership?.sizes[0]?.monthly ?? 0,
  };
  return {
    days,
    recent,
    plans,
    dueAgain,
    dueLater: 3,
    referrals,
    month,
  };
}

/**
 * The owner's calendar: sign in with the owner password, then see every
 * booked quote visit, cancel one, and block time off. In `demo` mode it shows
 * sample visits and changes nothing.
 */
export function AdminCalendar({ demo = false }: { demo?: boolean }) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [phase, setPhase] = useState<Phase>("checking");
  const [days, setDays] = useState<OwnerDay[]>([]);
  const [recent, setRecent] = useState<OwnerVisit[]>([]);
  const [plans, setPlans] = useState<OwnerPlan[]>([]);
  const [dueAgain, setDueAgain] = useState<OwnerReminder[]>([]);
  const [dueLater, setDueLater] = useState(0);
  const [referrals, setReferrals] = useState<OwnerReferral[]>([]);
  const [month, setMonth] = useState<OwnerMonth | null>(null);
  const [message, setMessage] = useState("");
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<View>("calendar");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const onReviewsSignedOut = useCallback(() => setPhase("signed-out"), []);

  const load = useCallback(async () => {
    if (demo) {
      const s = sample();
      setDays(s.days);
      setRecent(s.recent);
      setPlans(s.plans);
      setDueAgain(s.dueAgain);
      setDueLater(s.dueLater);
      setReferrals(s.referrals);
      setMonth(s.month);
      setPhase("ready");
      return;
    }
    const r = await ownerApi<Partial<OwnerCalendar>>("list");
    if (r.status === 401) return setPhase("signed-out");
    if (r.status === 503) return setPhase("not-set-up");
    if (!r.body.ok || !r.body.days) {
      setMessage(
        "Your calendar could not be loaded. Check your connection and try Refresh.",
      );
      setPhase((p) => (p === "checking" ? "signed-out" : p));
      return;
    }
    setDays(r.body.days);
    setRecent(r.body.recent ?? []);
    setPlans(r.body.plans ?? []);
    setDueAgain(r.body.dueAgain ?? []);
    setDueLater(r.body.dueLater ?? 0);
    setReferrals(r.body.referrals ?? []);
    setMonth(r.body.month ?? null);
    setPhase("ready");
  }, [demo]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads data once on mount
    void load();
  }, [load]);

  // After signing in, move focus to the calendar (not on a plain page load).
  const justSignedIn = useRef(false);
  useEffect(() => {
    if (phase === "ready" && justSignedIn.current) {
      justSignedIn.current = false;
      headingRef.current?.focus();
    }
  }, [phase]);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(
      new FormData(e.currentTarget).get("password") ?? "",
    );
    if (!password) return setLoginError("Please enter your password.");
    setBusy(true);
    const r = await ownerApi("login", { password });
    setBusy(false);
    if (r.body.ok) {
      justSignedIn.current = true;
      setLoginError("");
      setMessage("");
      return void load();
    }
    setLoginError(
      r.status === 401
        ? "That password is not right."
        : r.status === 429
          ? "Too many tries. Please wait 15 minutes and try again."
          : "Could not sign in right now. Check your connection.",
    );
  }

  async function signOut() {
    if (!demo) await ownerApi("logout");
    setDays([]);
    setPhase(demo ? "ready" : "signed-out");
  }

  async function cancelVisit(v: OwnerVisit) {
    if (demo) {
      setDays((all) => removeItem(all, v.id));
      setMessage(
        `Preview only: the visit with ${v.name} was not really cancelled.`,
      );
      return;
    }
    const r = await ownerApi<{ emailed?: boolean }>("cancel", { id: v.id });
    if (r.status === 401) return setPhase("signed-out");
    setMessage(
      r.body.ok
        ? `Cancelled the visit with ${v.name}. ${
            r.body.emailed
              ? "We emailed them."
              : `Please call or text them at ${v.phone} to let them know.`
          } The time is open again.`
        : "That visit could not be cancelled. Try Refresh.",
    );
    await load();
  }

  async function stopPlan(p: OwnerPlan) {
    if (demo) {
      setPlans((all) => all.filter((x) => x.id !== p.id));
      setMessage("Preview only: nothing was changed.");
      return;
    }
    const r = await ownerApi<{ notes?: string[] }>("stopPlan", { id: p.id });
    if (r.status === 401) return setPhase("signed-out");
    setMessage(
      r.body.ok
        ? [
            `Stopped the plan for ${p.customer}. Please call or text them at ${p.phone} to let them know.`,
            ...(r.body.notes ?? []),
          ].join(" ")
        : "That plan could not be stopped. Try Refresh.",
    );
    await load();
  }

  async function reminderDone(r: OwnerReminder) {
    if (demo) {
      setDueAgain((all) => all.filter((x) => x.id !== r.id));
      setMessage("Preview only: nothing was changed.");
      return;
    }
    const res = await ownerApi("reminderDone", { id: r.id });
    if (res.status === 401) return setPhase("signed-out");
    setMessage(
      res.body.ok
        ? `Took ${r.name} off the due-again list. Their details are deleted.`
        : "That reminder could not be removed. Try Refresh.",
    );
    await load();
  }

  async function spendCredit(r: OwnerReferral) {
    if (demo) {
      setReferrals((all) =>
        all
          .map((x) =>
            x.code === r.code ? { ...x, credits: x.credits - 1 } : x,
          )
          .filter((x) => x.credits > 0),
      );
      setMessage("Preview only: nothing was changed.");
      return;
    }
    const res = await ownerApi("useCredit", { code: r.code });
    if (res.status === 401) return setPhase("signed-out");
    setMessage(
      res.body.ok
        ? `Used one referral credit for ${r.name}.`
        : "That credit could not be used. Try Refresh.",
    );
    await load();
  }

  async function addReminder(input: {
    name: string;
    phone: string;
    offer: string;
    date: string;
  }): Promise<string> {
    if (demo) return "Preview only: nobody was added.";
    const res = await ownerApi<{ dueMonth?: string; message?: string }>(
      "addReminder",
      input,
    );
    if (res.status === 401) {
      setPhase("signed-out");
      return "";
    }
    if (!res.body.ok)
      return res.body.message ?? "Could not add them. Try again.";
    await load();
    return `Added ${input.name}. They will show here before ${res.body.dueMonth}.`;
  }

  async function unblock(b: OwnerBlock) {
    if (demo) {
      setDays((all) => removeItem(all, b.id));
      setMessage("Preview only: nothing was changed.");
      return;
    }
    const r = await ownerApi("unblock", { date: b.date, id: b.id });
    if (r.status === 401) return setPhase("signed-out");
    setMessage(
      r.body.ok
        ? "Time off removed. Customers can book that time again."
        : "That could not be removed. Try Refresh.",
    );
    await load();
  }

  if (phase === "checking")
    return (
      <p className={cardClass} role="status">
        Loading your calendar…
      </p>
    );

  if (phase === "not-set-up")
    return (
      <div className={cardClass}>
        <h2 className="text-2xl">Your calendar is not set up yet</h2>
        <p className="mt-3">
          Connect the booking database and set your owner password in Vercel.
          The steps are in docs/BOOKING_SETUP.md.
        </p>
      </div>
    );

  if (phase === "signed-out")
    return (
      <form onSubmit={signIn} noValidate className={`${cardClass} max-w-md`}>
        <h2 className="text-2xl">Sign in</h2>
        {message ? <p className="mt-3 text-red-800">{message}</p> : null}
        <label htmlFor={id("password")} className="mt-5 block font-semibold">
          Owner password
        </label>
        <input
          id={id("password")}
          name="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={loginError ? true : undefined}
          aria-describedby={loginError ? id("password-error") : undefined}
          className={inputClass}
        />
        {loginError ? (
          <p
            id={id("password-error")}
            className="mt-1 font-semibold text-red-800"
            role="alert"
          >
            {loginError}
          </p>
        ) : null}
        <button type="submit" disabled={busy} className={`${navyButton} mt-5`}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    );

  const visitCount = days.reduce(
    (n, d) => n + d.items.filter((i) => i.kind !== "block").length,
    0,
  );

  const tab = (name: View, label: string) => (
    <button
      type="button"
      aria-pressed={view === name}
      onClick={() => setView(name)}
      className={
        view === name
          ? navyButton
          : outlineButton.replace(
              "hover:bg-navy hover:text-white",
              "hover:bg-off-white",
            )
      }
    >
      {label}
    </button>
  );

  return (
    <div className="grid gap-6">
      {demo ? (
        <p className="rounded-lg border-2 border-dashed border-steel bg-white p-4">
          <strong>Preview only.</strong> These are sample visits, and nothing
          you do here is saved. On the live site you sign in with your owner
          password and see real bookings and reviews.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Owner page sections"
          className="flex flex-wrap gap-2"
        >
          {tab("calendar", "Calendar")}
          {membership ? tab("members", "Members") : null}
          {tab("reviews", "Reviews")}
          {tab("gifts", "Gift certificates")}
          {tab("promos", "Promotions")}
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className={outlineButton}
        >
          Sign out
        </button>
      </div>

      {view === "members" ? (
        <AdminMembers demo={demo} onSignedOut={onReviewsSignedOut} />
      ) : view === "reviews" ? (
        <AdminReviews demo={demo} onSignedOut={onReviewsSignedOut} />
      ) : view === "gifts" ? (
        <AdminGifts demo={demo} onSignedOut={onReviewsSignedOut} />
      ) : view === "promos" ? (
        <AdminPromos demo={demo} onSignedOut={onReviewsSignedOut} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 ref={headingRef} tabIndex={-1} className="text-2xl">
              {visitCount === 0
                ? "Nothing booked yet"
                : `${visitCount} ${visitCount === 1 ? "booking" : "bookings"} coming up`}
            </h2>
            <button
              type="button"
              onClick={() => void load()}
              className={outlineButton}
            >
              Refresh
            </button>
          </div>

          {month ? <MonthLine m={month} /> : null}

          <p className="min-h-6 font-semibold" role="status">
            {message}
          </p>

          <TimeOffForm
            demo={demo}
            onDone={(text) => {
              setMessage(text);
              void load();
            }}
            onSignedOut={() => setPhase("signed-out")}
          />

          <section aria-labelledby={id("upcoming")} className="grid gap-5">
            <h2 id={id("upcoming")} className="text-2xl">
              Upcoming
            </h2>
            {days.length === 0 ? (
              <p className={cardClass}>
                Nothing booked and no time off from today on.
              </p>
            ) : (
              days.map((d) => (
                <div key={d.date} className={cardClass}>
                  <DayHeader d={d} />
                  <ul className="mt-4 grid gap-4">
                    {d.items.map((item) =>
                      item.kind === "visit" ? (
                        <VisitItem
                          key={item.id}
                          v={item}
                          onCancel={cancelVisit}
                        />
                      ) : item.kind === "repeat" ? (
                        <RepeatItem key={`${item.id}-${item.date}`} r={item} />
                      ) : (
                        <BlockItem key={item.id} b={item} onRemove={unblock} />
                      ),
                    )}
                  </ul>
                </div>
              ))
            )}
          </section>

          <DueAgainList
            due={dueAgain}
            later={dueLater}
            onDone={reminderDone}
            onAdd={addReminder}
            headingId={id("due")}
          />
          <ReferralList
            referrals={referrals}
            onUse={spendCredit}
            headingId={id("referrals")}
          />
          <PlansList plans={plans} onStop={stopPlan} headingId={id("plans")} />
          <RecentList recent={recent} headingId={id("recent")} />
        </>
      )}
    </div>
  );
}

/** The day, what its jobs add up to, and one route through its stops. */
function DayHeader({ d }: { d: OwnerDay }) {
  const stops = d.items.filter(
    (i): i is OwnerVisit | OwnerRepeat => i.kind !== "block",
  );
  const total = stops.reduce(
    (sum, i) => sum + (i.kind === "repeat" ? i.total : i.job ? i.job.total : 0),
    0,
  );
  const route = routeUrl(
    [...stops].sort((a, b) => a.start - b.start).map((i) => i.address),
  );
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h3 className="font-display text-xl">{d.day}</h3>
      {stops.length > 0 ? (
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <span>
            {stops.length} {stops.length === 1 ? "stop" : "stops"}
            {total > 0 ? `, ${dollars(total)} booked` : ""}
          </span>
          {route ? (
            <a
              href={route}
              className="font-semibold underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Route for the day
              <span className="sr-only"> (opens Google Maps in a new tab)</span>
            </a>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

/** Texts ready to send from the owner's phone: a reminder and "on my way". */
function ReadyTexts({
  name,
  phone,
  date,
  when,
  job,
  prep,
  total,
  plan,
  member,
}: {
  name: string;
  phone: string;
  date: string;
  when: string;
  job: string;
  prep?: string;
  /** The job's price, for the "Job done" text. */
  total?: number;
  /** For a one-time job: a plan to offer in the "Job done" text. */
  plan?: { label: string; factor: number; link: string };
  /** For a home with two or more jobs or plans: the membership. */
  member?: MemberPitch;
}) {
  const reminder = reminderText({
    name,
    day: formatDay(date),
    when,
    job,
    prep,
  });
  return (
    <>
      <a href={smsHref(phone, reminder)} className="font-semibold underline">
        Reminder text
      </a>
      <a
        href={smsHref(phone, onMyWayText(name))}
        className="font-semibold underline"
      >
        On my way
      </a>
      <a
        href={smsHref(phone, jobDoneText({ name, total, plan, member }))}
        className="font-semibold underline"
      >
        Job done
      </a>
    </>
  );
}

function removeItem(days: OwnerDay[], itemId: string): OwnerDay[] {
  return days
    .map((d) => ({ ...d, items: d.items.filter((i) => i.id !== itemId) }))
    .filter((d) => d.items.length > 0);
}

function VisitItem({
  v,
  onCancel,
}: {
  v: OwnerVisit;
  onCancel: (v: OwnerVisit) => Promise<void>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const tel = telOf(v.phone);
  return (
    <li className="rounded-lg border-2 border-navy p-4">
      <p className="font-display text-lg">
        {v.when}{" "}
        <span className="font-sans text-base font-semibold">
          ·{" "}
          {v.job
            ? v.job.prepaid
              ? `Job, collect ${dollars(v.job.prepaid.total)} for the year`
              : `Job, ${dollars(v.job.total)}`
            : "Quote visit"}
        </span>
      </p>
      <p className="mt-1 text-lg font-semibold">{v.name}</p>
      {v.job ? (
        <>
          <p className="mt-1">
            {v.job.name}: {v.job.size}. About {v.job.length}.
          </p>
          {v.job.lines.length > 1 ? (
            <p className="mt-1 text-muted">{v.job.lines.slice(1).join("; ")}</p>
          ) : null}
          <p className="mt-1 text-muted">
            {[
              v.job.tripFee ? `Trip fee ${dollars(v.job.tripFee)}` : "",
              v.job.neighborOff
                ? `Neighbor deal ${dollars(-v.job.neighborOff)}`
                : "",
              v.job.secondPlanOff
                ? `Second plan ${dollars(-v.job.secondPlanOff)}`
                : "",
              v.job.promoOff
                ? `Promotion ${dollars(-v.job.promoOff)}${v.job.promo ? ` (${v.job.promo})` : ""}`
                : "",
              v.job.plan ? `Plan: ${v.job.plan}` : "",
              v.job.prepaid
                ? `First year paid up front: ${v.job.prepaid.visits} visits`
                : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {v.job.gift ? (
            <p className="mt-1 font-semibold">
              Gift certificate {v.job.gift.code}: {dollars(v.job.gift.balance)}{" "}
              left when they booked. Take it off on the Gift certificates tab.
            </p>
          ) : null}
        </>
      ) : (
        <p className="mt-1">{v.services.join(", ")}</p>
      )}
      <p className="mt-1">{v.address}</p>
      {v.notes ? <p className="mt-1 text-muted">Notes: {v.notes}</p> : null}
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        <a href={`tel:${tel}`} className="font-semibold underline">
          Call {v.phone}
        </a>
        <a href={`sms:${tel}`} className="font-semibold underline">
          Text
        </a>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.address)}`}
          className="font-semibold underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Map<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <ReadyTexts
          name={v.name}
          phone={v.phone}
          date={v.date}
          when={v.when}
          job={v.job ? v.job.name : "quote visit"}
          prep={v.job?.prep}
          total={v.job?.prepaid ? v.job.prepaid.total : v.job?.total}
          plan={v.job?.planPitch}
          member={v.job?.memberPitch}
        />
        {v.email ? (
          <a href={`mailto:${v.email}`} className="font-semibold underline">
            Email
          </a>
        ) : null}
      </p>
      {confirming ? (
        <div className="mt-4 rounded-lg border-2 border-red-700 bg-red-50 p-3">
          <p className="font-semibold text-red-900">
            Cancel the {v.job ? "job" : "visit"} with {v.name}?
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                await onCancel(v);
                setBusy(false);
                setConfirming(false);
              }}
              className="inline-flex min-h-12 items-center rounded-lg bg-red-800 px-5 font-semibold text-white hover:bg-red-900 disabled:opacity-70"
            >
              {busy ? "Cancelling…" : "Yes, cancel it"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className={outlineButton}
            >
              No, keep it
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className={`${outlineButton} mt-4`}
        >
          Cancel {v.job ? "job" : "visit"}
        </button>
      )}
    </li>
  );
}

function RepeatItem({ r }: { r: OwnerRepeat }) {
  const tel = telOf(r.phone);
  return (
    <li className="rounded-lg border-2 border-line p-4">
      <p className="font-display text-lg">
        {r.when}{" "}
        <span className="font-sans text-base font-semibold">
          ·{" "}
          {r.member
            ? r.member.due > 0
              ? `Member visit, collect ${dollars(r.member.due)} membership payment`
              : "Member visit, nothing to collect"
            : `Plan visit, ${r.prepaid ? "paid up front" : dollars(r.total)}`}
        </span>
      </p>
      <p className="mt-1 text-lg font-semibold">{r.name}</p>
      <p className="mt-1">{r.plan}</p>
      <p className="mt-1">{r.address}</p>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        <a href={`tel:${tel}`} className="font-semibold underline">
          Call {r.phone}
        </a>
        <a href={`sms:${tel}`} className="font-semibold underline">
          Text
        </a>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.address)}`}
          className="font-semibold underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Map<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <ReadyTexts
          name={r.name}
          phone={r.phone}
          date={r.date}
          when={r.when}
          job={r.job ?? "visit"}
          prep={r.prep}
          total={r.prepaid || r.member ? undefined : r.total}
          member={r.memberPitch}
        />
      </p>
    </li>
  );
}

function PlansList({
  plans,
  onStop,
  headingId,
}: {
  plans: OwnerPlan[];
  onStop: (p: OwnerPlan) => Promise<void>;
  headingId: string;
}) {
  const [confirming, setConfirming] = useState("");
  if (plans.length === 0) return null;
  return (
    <section aria-labelledby={headingId} className={cardClass}>
      <h2 id={headingId} className="text-2xl">
        Repeat plans ({plans.length})
      </h2>
      <p className="mt-2 text-muted">
        Each plan comes back on the same weekday and arrival window. Repeat
        visits show on your calendar for the next two months.
      </p>
      <ul className="mt-4 grid gap-4">
        {plans.map((p) => (
          <li key={p.id} className="rounded-lg border-2 border-line p-4">
            <p className="font-semibold">
              {p.name}, {p.label.toLowerCase()}: {dollars(p.perVisit)} a visit
            </p>
            <p className="mt-1">
              {p.customer} · {p.phone}
            </p>
            <p className="mt-1">{p.address}</p>
            <p className="mt-1 text-muted">
              {[`Since ${p.since}`, ...p.notes].join(" · ")}
            </p>
            {confirming === p.id ? (
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    await onStop(p);
                    setConfirming("");
                  }}
                  className="inline-flex min-h-12 items-center rounded-lg bg-red-800 px-5 font-semibold text-white hover:bg-red-900"
                >
                  Yes, stop this plan
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming("")}
                  className={outlineButton}
                >
                  No, keep it
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(p.id)}
                className={`${outlineButton} mt-3`}
              >
                Stop plan
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Customers who ticked "text me when it's due again" when they booked, from
 * a few weeks before it is due. Each text is ready to send in one tap.
 */
function DueAgainList({
  due,
  later,
  onDone,
  onAdd,
  headingId,
}: {
  due: OwnerReminder[];
  later: number;
  onDone: (r: OwnerReminder) => Promise<void>;
  onAdd: (input: {
    name: string;
    phone: string;
    offer: string;
    date: string;
  }) => Promise<string>;
  headingId: string;
}) {
  const [busy, setBusy] = useState("");
  const laterLine =
    later > 0
      ? `${later} more ${later === 1 ? "is" : "are"} waiting for later months.`
      : "";
  return (
    <section aria-labelledby={headingId} className={cardClass}>
      <h2 id={headingId} className="text-2xl">
        Due again: text to rebook ({due.length})
      </h2>
      <p className="mt-2 text-muted">
        These customers asked, when they booked, for a text when the job is due
        again. Tap Send text, then Sent to take them off the list. Text each one
        once, and never anyone who did not ask.
      </p>
      {due.length === 0 ? (
        <p className="mt-4">
          Nobody is due yet.{laterLine ? ` ${laterLine}` : ""}
        </p>
      ) : (
        <>
          <ul className="mt-4 grid gap-4">
            {due.map((r) => (
              <li key={r.id} className="rounded-lg border-2 border-line p-4">
                <p className="font-semibold">
                  {r.name} · {r.job}
                </p>
                <p className="mt-1 text-muted">
                  Last done {r.lastDay}. Due around {r.dueMonth}.
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <a
                    href={smsHref(
                      r.phone,
                      dueAgainText({
                        name: r.name,
                        job: r.job,
                        link: r.bookUrl,
                      }),
                    )}
                    className={navyButton}
                  >
                    Send text
                  </a>
                  <button
                    type="button"
                    disabled={busy === r.id}
                    onClick={async () => {
                      setBusy(r.id);
                      await onDone(r);
                      setBusy("");
                    }}
                    className={outlineButton}
                  >
                    Sent<span className="sr-only"> to {r.name}</span>, take off
                    the list
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {laterLine ? <p className="mt-3 text-muted">{laterLine}</p> : null}
        </>
      )}
      <AddReminderForm onAdd={onAdd} />
    </section>
  );
}

/** Add a customer who asked in person or by phone for a due-again text. */
function AddReminderForm({
  onAdd,
}: {
  onAdd: (input: {
    name: string;
    phone: string;
    offer: string;
    date: string;
  }) => Promise<string>;
}) {
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;
  const choices = offers.filter((o) => o.remindMonths);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <details className="mt-5 rounded-lg border-2 border-line p-4">
      <summary className="cursor-pointer font-semibold">
        Add a customer who asked you in person
      </summary>
      <p className="mt-2 text-muted">
        Only add people who said yes to a reminder text.
      </p>
      <form
        className="mt-3 grid gap-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const form = e.currentTarget;
          setBusy(true);
          const text = await onAdd({
            name: String(f.get("name") ?? ""),
            phone: String(f.get("phone") ?? ""),
            offer: String(f.get("offer") ?? ""),
            date: String(f.get("date") ?? ""),
          });
          setBusy(false);
          setNote(text);
          if (text.startsWith("Added")) form.reset();
        }}
      >
        <div>
          <label htmlFor={id("name")} className="font-semibold">
            Name
          </label>
          <input
            id={id("name")}
            name="name"
            autoComplete="off"
            required
            maxLength={100}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={id("phone")} className="font-semibold">
            Phone
          </label>
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            autoComplete="off"
            required
            maxLength={30}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={id("offer")} className="font-semibold">
            Job
          </label>
          <select id={id("offer")} name="offer" className={inputClass}>
            {choices.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={id("date")} className="font-semibold">
            Day of the job
          </label>
          <input
            id={id("date")}
            name="date"
            type="date"
            required
            defaultValue={todayLocal()}
            className={inputClass}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={busy} className={navyButton}>
            Add to Due again
          </button>
          <p role="status" className="font-semibold">
            {note}
          </p>
        </div>
      </form>
    </details>
  );
}

/** This month's booked jobs and what the repeat plans bring in. */
function MonthLine({ m }: { m: OwnerMonth }) {
  return (
    <p className="text-lg">
      <span className="font-semibold">{m.label}:</span> {m.jobs} online{" "}
      {m.jobs === 1 ? "job" : "jobs"}, {dollars(m.booked)} booked
      {m.plansMonthly > 0
        ? `. Repeat plans bring in about ${dollars(m.plansMonthly)} a month`
        : ""}
      {m.members > 0
        ? `. ${m.members} home care ${m.members === 1 ? "member pays" : "members pay"} ${dollars(m.membersMonthly)} a month`
        : ""}
      .
    </p>
  );
}

/** Customers who earned referral credits, to use on jobs booked by phone. */
function ReferralList({
  referrals,
  onUse,
  headingId,
}: {
  referrals: OwnerReferral[];
  onUse: (r: OwnerReferral) => Promise<void>;
  headingId: string;
}) {
  const [busy, setBusy] = useState("");
  if (!referral || referrals.length === 0) return null;
  return (
    <section aria-labelledby={headingId} className={cardClass}>
      <h2 id={headingId} className="text-2xl">
        Referral credits ({referrals.length})
      </h2>
      <p className="mt-2 text-muted">
        Each credit is {referral.referrerPercent}% off one job. Online bookings
        use it by themselves. If they book by phone, take{" "}
        {referral.referrerPercent}% off and tap Used one.
      </p>
      <ul className="mt-4 grid gap-3">
        {referrals.map((r) => (
          <li
            key={r.code}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-line p-4"
          >
            <span>
              <span className="font-semibold">{r.name}</span> · {r.phone} ·{" "}
              {r.credits} {r.credits === 1 ? "credit" : "credits"} ({r.friends}{" "}
              {r.friends === 1 ? "friend" : "friends"} booked)
            </span>
            <button
              type="button"
              disabled={busy === r.code}
              onClick={async () => {
                setBusy(r.code);
                await onUse(r);
                setBusy("");
              }}
              className={outlineButton}
            >
              Used one<span className="sr-only"> for {r.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Text a customer the Google review link in one tap. */
function RecentList({
  recent,
  headingId,
}: {
  recent: OwnerVisit[];
  headingId: string;
}) {
  if (recent.length === 0) return null;
  const canAsk = Boolean(business.googleReviewUrl);
  return (
    <section aria-labelledby={headingId} className={cardClass}>
      <h2 id={headingId} className="text-2xl">
        Recent jobs: ask for a review
      </h2>
      <p className="mt-2 text-muted">
        {canAsk
          ? "Tap Ask for a review to open a text with your Google review link, ready to send."
          : "Add your Google review link (googleReviewUrl in config/business.ts) to text review requests in one tap."}
      </p>
      <ul className="mt-4 grid gap-3">
        {recent.map((v) => (
          <li
            key={v.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-line p-4"
          >
            <span>
              <span className="font-semibold">{v.name}</span> ·{" "}
              {formatDay(v.date)} · {v.job ? v.job.name : "Quote visit"}
            </span>
            {canAsk ? (
              <a
                href={smsHref(v.phone, reviewText(v.name))}
                className={navyButton}
              >
                Ask for a review
              </a>
            ) : (
              <a href={`sms:${telOf(v.phone)}`} className={outlineButton}>
                Text
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function BlockItem({
  b,
  onRemove,
}: {
  b: OwnerBlock;
  onRemove: (b: OwnerBlock) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-off-white p-4">
      <p>
        <span className="font-display text-lg">{b.when}</span>{" "}
        <span className="font-semibold">· Time off</span>
        {b.note ? <span className="block text-muted">{b.note}</span> : null}
      </p>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await onRemove(b);
          setBusy(false);
        }}
        className={outlineButton}
      >
        Remove<span className="sr-only"> time off, {b.when}</span>
      </button>
    </li>
  );
}

function TimeOffForm({
  demo,
  onDone,
  onSignedOut,
}: {
  demo: boolean;
  onDone: (message: string) => void;
  onSignedOut: () => void;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [allDay, setAllDay] = useState(true);
  const [start, setStart] = useState("08:00");
  const [end, setEnd] = useState("12:00");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- today's date, read once in the browser
    setFrom(todayLocal());
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!from) return setError("Please pick a date.");
    if (to && to < from)
      return setError("The end date is before the start date.");
    if (!allDay && end <= start)
      return setError("Pick a start time before the end time.");
    setError("");
    if (demo) return onDone("Preview only: no time was blocked.");
    setBusy(true);
    const r = await ownerApi<{ days?: number; overlapsVisits?: number }>(
      "block",
      {
        from,
        ...(to ? { to } : {}),
        allDay,
        ...(allDay ? {} : { start, end }),
        note,
      },
    );
    setBusy(false);
    if (r.status === 401) return onSignedOut();
    if (!r.body.ok) {
      setError(
        r.body.error === "too_long"
          ? "Block at most 120 days at a time."
          : (r.body.message ?? "That time could not be blocked. Try again."),
      );
      return;
    }
    setTo("");
    setNote("");
    const n = r.body.days ?? 1;
    const clash = r.body.overlapsVisits ?? 0;
    onDone(
      `Blocked ${n === 1 ? "1 day" : `${n} days`}. Customers can no longer book that time.${
        clash > 0
          ? ` ${clash === 1 ? "1 visit is" : `${clash} visits are`} already booked in that time and still on: cancel below if needed.`
          : ""
      }`,
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className={cardClass}
      aria-labelledby={id("heading")}
    >
      <h2 id={id("heading")} className="text-2xl">
        Block time off
      </h2>
      <p className="mt-2 text-muted">
        Days off, appointments or jobs booked by phone. Customers will not be
        able to book a quote visit in that time.
      </p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={id("from")} className="font-semibold">
            Date
          </label>
          <input
            id={id("from")}
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={id("to")} className="font-semibold">
            Through{" "}
            <span className="font-normal text-steel">
              (optional, for several days)
            </span>
          </label>
          <input
            id={id("to")}
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => setTo(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>
      <label className="mt-5 flex min-h-12 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          checked={allDay}
          onChange={(e) => setAllDay(e.target.checked)}
          className="size-6 accent-navy"
        />
        The whole day
      </label>
      {allDay ? null : (
        <div className="mt-3 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={id("start")} className="font-semibold">
              From
            </label>
            <select
              id={id("start")}
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className={inputClass}
            >
              {FROM_TIMES.map((t) => (
                <option key={t} value={t}>
                  {timeLabel(t)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={id("end")} className="font-semibold">
              Until
            </label>
            <select
              id={id("end")}
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className={inputClass}
            >
              {UNTIL_TIMES.map((t) => (
                <option key={t} value={t}>
                  {timeLabel(t)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
      <div className="mt-5">
        <label htmlFor={id("note")} className="font-semibold">
          Note for yourself{" "}
          <span className="font-normal text-steel">(optional)</span>
        </label>
        <input
          id={id("note")}
          value={note}
          maxLength={60}
          onChange={(e) => setNote(e.target.value)}
          className={inputClass}
        />
      </div>
      {error ? (
        <p className="mt-3 font-semibold text-red-800" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className={`${navyButton} mt-5`}>
        {busy ? "Blocking…" : "Block this time"}
      </button>
    </form>
  );
}
