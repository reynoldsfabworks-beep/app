import { describe, expect, it } from "vitest";
import { business } from "@config/business";
import { jobsDoneBy, membership } from "@config/offers";
import { candidateSlots } from "@/lib/booking";
import { jobSchema } from "@/lib/bookingSchema";
import { membershipCoversService } from "@/components/content/MembershipNote";
import { MIN_SQFT, quoteJob, type JobInput } from "@/lib/jobPrice";
import { bookJob } from "@/lib/jobs";
import {
  dueDates,
  earlyCancel,
  membershipFrom,
  membershipMaxSqft,
  membershipMisfit,
  membershipMonthlyFor,
  membershipPrices,
  membershipRows,
  membershipSizes,
  nextDue,
  paidThrough,
  unpaidDues,
} from "@/lib/membership";
import {
  memberSchema,
  ownerAddMember,
  ownerMemberPaid,
  ownerMembers,
  ownerMemberUndoPaid,
  ownerRemoveMember,
  ownerStopMember,
} from "@/lib/members";
import {
  jobDoneText,
  memberPaymentText,
  memberReceiptText,
  memberStopText,
  memberWelcomeText,
} from "@/lib/ownerTexts";
import { memoryStore } from "@/lib/store";
import { zipZone } from "@/lib/zipZones";
import {
  listOpenSlots,
  ownerCalendar,
  ownerStopPlan,
  type Deps,
  type OwnerRepeat,
} from "@/lib/visits";

// Monday, December 7, 2026, 10:00 am in California.
const NOW = Date.parse("2026-12-07T18:00:00Z");
const DAY = 86_400_000;

function setup(now = NOW) {
  const store = memoryStore();
  let n = 0;
  let clock = now;
  const deps: Deps = {
    store,
    linkSecret: "test-secret",
    notify: async () => true,
    now: () => clock,
    newId: (prefix) => `${prefix}_${String(++n).padStart(20, "0")}`,
  };
  return { store, deps, later: (days: number) => (clock += days * DAY) };
}

/** Trash cans first (Wednesday), the bigger visits spread through the year. */
const firstVisits = [
  { date: "2027-03-03", time: "08:30" }, // gutters
  { date: "2027-05-05", time: "08:30" }, // windows
  { date: "2027-01-13", time: "10:30" }, // dryer vent
  { date: "2026-12-09", time: "08:30" }, // trash cans
];

const memberInput = (extra: Record<string, unknown> = {}) =>
  memberSchema.parse({
    name: "Robin Member",
    phone: "(510) 555-0144",
    email: "",
    street: "5 Oak Ct",
    city: "Newark",
    zip: "94560",
    sqft: 1800,
    stories: 1,
    visits: firstVisits,
    agreed: "By text",
    notes: "Pickup is Wednesday.",
    ...extra,
  });

const price = (input: JobInput) => {
  const r = quoteJob(input);
  if (!r.ok) throw new Error(r.error);
  return r.quote;
};

const contact = {
  name: "Pat Example",
  phone: "(510) 555-0100",
  email: "pat@example.com",
  street: "1 Main St",
  city: "Newark",
  zip: "94560",
  notes: "",
  consent: "yes",
  company: "",
};

const jobData = (
  slot: string,
  job: Record<string, unknown>,
  extra: Record<string, unknown> = {},
) => jobSchema.parse({ kind: "job", job, slot, ...contact, ...extra });

const mow = { offer: "lawn-mowing", option: "small" };
const lengthOf = (input: JobInput) => ({
  workMinutes: price(input).minutes,
  doneBy: jobsDoneBy,
});

describe("membership payments and the early-cancel rule", () => {
  it("falls due on the start day and the same day each month", () => {
    expect(dueDates("2027-01-31", "2027-04-30")).toEqual([
      "2027-01-31",
      "2027-02-28",
      "2027-03-31",
      "2027-04-30",
    ]);
    const m = {
      startDate: "2026-12-09",
      payments: [{ due: "2026-12-09", amount: 109, date: "2026-12-09", how: "Cash" }],
    };
    expect(unpaidDues(m, "2027-01-08")).toEqual([]);
    expect(unpaidDues(m, "2027-02-10")).toEqual(["2027-01-09", "2027-02-09"]);
    expect(nextDue(m)).toBe("2027-01-09");
    expect(paidThrough(m)).toBe("2027-01-08");
    expect(paidThrough({ ...m, payments: [] })).toBeNull();
  });

  it("charges the plan value of the visits so far, less what was paid, in the first year", () => {
    const visits = [
      { offer: "trash-can-cleaning", label: "Trash cans", everyWeeks: 4, firstDate: "2026-12-09", time: "08:30", value: 45, planId: "p_1" },
      { offer: "gutter-cleaning", label: "Gutters", everyWeeks: 26, firstDate: "2026-12-10", time: "08:30", value: 198, planId: "p_2" },
    ];
    const payments = [{ due: "2026-12-09", amount: 109, date: "2026-12-09", how: "Cash" }];
    const ec = earlyCancel({ startDate: "2026-12-09", payments, visits }, "2027-01-06");
    // Trash cans Dec 9 and Jan 6, gutters Dec 10.
    expect(ec.lines.map((l) => l.count)).toEqual([2, 1]);
    expect(ec.worth).toBe(2 * 45 + 198);
    expect(ec.paid).toBe(109);
    expect(ec.owed).toBe(2 * 45 + 198 - 109);
    expect(ec.firstYear).toBe(true);
    // After 12 months nothing more is owed.
    const late = earlyCancel({ startDate: "2026-12-09", payments, visits }, "2027-12-09");
    expect(late.firstYear).toBe(false);
    expect(late.owed).toBe(0);
    // Paid more than the visits were worth: nothing owed.
    expect(
      earlyCancel(
        { startDate: "2026-12-09", payments: [{ ...payments[0], amount: 500 }], visits },
        "2026-12-10",
      ).owed,
    ).toBe(0);
  });

  it("only takes homes the price covers, within reach", () => {
    if (!membership) return;
    expect(membershipMisfit({ sqft: 1800, stories: 1, zip: "94560" })).toBeNull();
    expect(
      membershipMisfit({ sqft: membershipMaxSqft(), stories: 2, zip: "94560" }),
    ).toBeNull();
    expect(
      membershipMisfit({ sqft: membershipMaxSqft() + 1, stories: 1, zip: "94560" }),
    ).toMatch(/square feet/);
    expect(
      membershipMisfit({ sqft: 1800, stories: membership.maxStories + 1, zip: "94560" }),
    ).toMatch(/stories/);
    expect(zipZone("95814")).not.toBe(1);
    expect(membershipMisfit({ sqft: 1800, stories: 1, zip: "95814" })).toMatch(
      /miles/,
    );
  });
});

describe("members on the owner page", () => {
  it("adds a member and puts every kind of visit on the calendar, the first day included", async () => {
    if (!membership) return;
    const { deps, store } = setup();
    const r = await ownerAddMember(deps, memberInput());
    expect(r.ok).toBe(true);
    if (!r.ok) return;

    const plans = await store.listPlans();
    expect(plans).toHaveLength(membership.visits.length);
    for (const p of plans) {
      expect(p.member).toBe(r.id);
      expect(p.perVisit).toBe(0);
    }
    const [m] = await ownerMembers(deps);
    expect(m.startDate).toBe("2026-12-09");
    expect(m.monthly).toBe(membershipMonthlyFor(1800));
    expect(m.monthly).toBe(membershipSizes()[0].monthly);
    expect(m.unpaid).toEqual([]);
    // Each visit's value is its plan price for this home.
    const rows = membershipRows(1800, 1);
    expect(m.ifStopped.lines.map((l) => l.each)).toEqual(rows.map((x) => x.perVisit));

    const cal = await ownerCalendar(deps);
    // Not in the repeat plans list: they're on the Members tab.
    expect(cal.plans).toEqual([]);
    expect(cal.month.members).toBe(1);
    expect(cal.month.membersMonthly).toBe(m.monthly);
    const repeats = cal.days
      .flatMap((d) => d.items)
      .filter((i): i is OwnerRepeat => i.kind === "repeat");
    const trash = repeats.filter((i) => i.job === "Trash can cleaning");
    expect(trash.map((i) => i.date).slice(0, 2)).toEqual([
      "2026-12-09",
      "2027-01-06",
    ]);
    expect(trash[0].total).toBe(0);
    expect(trash[0].member).toEqual({ due: m.monthly });
    expect(trash[0].plan).toContain("Member:");
    expect(repeats.some((i) => i.date === "2027-01-13")).toBe(true);

    // Their time is taken for online bookings.
    const open = await listOpenSlots(deps);
    expect(candidateSlots(business.booking!, NOW).some((s) => s.id === "2026-12-09T08:30")).toBe(true);
    expect(open.some((s) => s.id === "2026-12-09T08:30")).toBe(false);

    // A member's visits can't be stopped like a plan.
    expect((await ownerStopPlan(deps, plans[0].id)).ok).toBe(false);
  });

  it("records payments in order and shows what to collect at each visit", async () => {
    if (!membership) return;
    const { deps } = setup();
    const r = await ownerAddMember(deps, memberInput());
    if (!r.ok) throw new Error(r.message);
    const pay = (amount: unknown, how = "Cash") =>
      ownerMemberPaid(deps, { id: r.id, amount, date: "2026-12-07", how });
    const monthly = membershipMonthlyFor(1800)!;

    expect((await pay(0)).ok).toBe(false);
    expect((await pay(109, "Bitcoin")).ok).toBe(false);
    const first = await pay(monthly);
    expect(first).toEqual({ ok: true, due: "2026-12-09", amount: monthly });
    const second = await pay(monthly, "Zelle");
    expect(second.ok && second.due).toBe("2027-01-09");

    let [m] = await ownerMembers(deps);
    expect(m.paidThrough).toBe("2027-02-08");
    expect(m.payments[0].how).toBe("Zelle");
    expect((await ownerMemberUndoPaid(deps, r.id)).ok).toBe(true);
    [m] = await ownerMembers(deps);
    expect(m.paidThrough).toBe("2027-01-08");
    expect(m.nextDue).toBe("2027-01-09");

    const cal = await ownerCalendar(deps);
    const trash = cal.days
      .flatMap((d) => d.items)
      .filter((i): i is OwnerRepeat => i.kind === "repeat" && i.job === "Trash can cleaning");
    expect(trash.map((i) => i.member?.due)).toEqual([
      0, // Dec 9: paid
      0, // Jan 6: next payment not due until Jan 9
      monthly, // Feb 3: January's not paid
    ]);
  });

  it("refuses a home the price does not cover", async () => {
    if (!membership) return;
    const { deps, store } = setup();
    const big = await ownerAddMember(deps, memberInput({ sqft: membershipMaxSqft() + 1 }));
    expect(big.ok).toBe(false);
    const far = await ownerAddMember(deps, memberInput({ zip: "95814" }));
    expect(far.ok).toBe(false);
    expect(await store.listPlans()).toEqual([]);
    expect(memberSchema.safeParse({ ...memberInput(), agreed: "" }).success).toBe(false);
    // Too small to price is refused by the form, not by a crash.
    expect(() => memberInput({ sqft: MIN_SQFT - 1 })).toThrow();
    expect(() => membershipRows(MIN_SQFT, 1)).not.toThrow();
  });

  it("charges each home the price of the first size it fits", async () => {
    if (!membership) return;
    const sizes = membershipSizes();
    expect(sizes.length).toBeGreaterThan(0);
    for (const [i, s] of sizes.entries()) {
      expect(membershipMonthlyFor(s.maxSqft)).toBe(s.monthly);
      const next = sizes[i + 1];
      expect(membershipMonthlyFor(s.maxSqft + 1)).toBe(next ? next.monthly : null);
      expect(membershipPrices()).toContain(
        `$${s.monthly} a month for homes up to ${s.maxSqft.toLocaleString("en-US")} square feet`,
      );
      // Bigger sizes cost more, never less.
      if (next) expect(next.monthly).toBeGreaterThan(s.monthly);
      // The largest one-story home each price covers saves on it.
      const planYear = membershipRows(s.maxSqft, 1).reduce((t, r) => t + r.year, 0);
      expect(planYear).toBeGreaterThan(s.monthly * 12);
    }
    expect(membershipFrom()).toBe(sizes[0].monthly);
    expect(membershipMaxSqft()).toBe(sizes.at(-1)!.maxSqft);

    const { deps } = setup();
    const big = membershipMaxSqft();
    const r = await ownerAddMember(deps, memberInput({ sqft: big, stories: 2 }));
    if (!r.ok) throw new Error(r.message);
    expect(r.warnings.some((w) => /repeat plans/.test(w))).toBe(false);
    const [m] = await ownerMembers(deps);
    expect(m.monthly).toBe(membershipMonthlyFor(big));
    expect((await ownerCalendar(deps)).month.membersMonthly).toBe(m.monthly);
  });

  it("warns when plans would cost a home less than its membership price", async () => {
    if (!membership) return;
    const yearOnPlans = (sqft: number) =>
      membershipRows(sqft, 1).reduce((t, r) => t + r.year, 0);
    // Just over a size, a home pays the next price on less work.
    const cheaper = Array.from({ length: membershipMaxSqft() - MIN_SQFT }, (_, i) => MIN_SQFT + i)
      .find((sqft) => yearOnPlans(sqft) < (membershipMonthlyFor(sqft) ?? 0) * 12);
    if (cheaper === undefined) return;
    const { deps } = setup();
    const r = await ownerAddMember(deps, memberInput({ sqft: cheaper }));
    if (!r.ok) throw new Error(r.message);
    expect(r.warnings.join(" ")).toMatch(/on repeat plans, less than the membership/);
  });

  it("stops a member: visits come off, the early-cancel amount is kept", async () => {
    if (!membership) return;
    const { deps, store, later } = setup();
    const r = await ownerAddMember(deps, memberInput());
    if (!r.ok) throw new Error(r.message);
    const monthly = membershipMonthlyFor(1800)!;
    await ownerMemberPaid(deps, { id: r.id, amount: monthly, date: "2026-12-07", how: "Cash" });
    later(31); // January 7: trash cans on Dec 9 and Jan 6.
    const [m] = await ownerMembers(deps);
    const trashValue = m.ifStopped.lines.find((l) => l.label.startsWith("Trash"))!;
    expect(trashValue.count).toBe(2);
    expect(m.ifStopped.owed).toBe(Math.max(0, 2 * trashValue.each - monthly));

    const stopped = await ownerStopMember(deps, { id: r.id, owed: 12.5 });
    expect(stopped).toEqual({ ok: true, owed: 12.5 });
    expect(await store.listPlans()).toEqual([]);
    const [after] = await ownerMembers(deps);
    expect(after.stopped).toEqual({ date: "2027-01-07", owed: 12.5 });
    expect(after.visits.every((v) => v.next === null)).toBe(true);
    expect((await ownerCalendar(deps)).month.members).toBe(0);
    // Can't pay or stop again; the record can be deleted.
    expect((await ownerMemberPaid(deps, { id: r.id, amount: 1, date: "2027-01-07", how: "Cash" })).ok).toBe(false);
    expect((await ownerStopMember(deps, { id: r.id, owed: 0 })).ok).toBe(false);
    expect((await ownerRemoveMember(deps, r.id)).ok).toBe(true);
    expect(await ownerMembers(deps)).toEqual([]);
  });

  it("does not count member visits for the second-plan saving", async () => {
    if (!membership) return;
    const { deps } = setup();
    await ownerAddMember(deps, memberInput({ street: "1 Main St" }));
    const open = await listOpenSlots(deps, lengthOf(mow));
    const b = await bookJob(deps, jobData(open[0].id, { ...mow, plan: "weekly" }));
    expect(b.ok && b.job.total).toBe(price({ ...mow, plan: "weekly" }).total);
  });

  it("offers the membership in the Job done text to homes with two or more jobs", async () => {
    if (!membership) return;
    const { deps } = setup();
    const slot = candidateSlots(business.booking!, NOW, lengthOf(mow))[0];
    const one = await bookJob(deps, jobData(slot.id, mow));
    expect(one.ok).toBe(true);
    let visits = (await ownerCalendar(deps)).days.flatMap((d) => d.items);
    expect(visits.find((i) => i.kind === "visit")).toBeDefined();
    expect(
      visits.some((i) => i.kind === "visit" && i.job?.memberPitch),
    ).toBe(false);

    const open = await listOpenSlots(deps, lengthOf(mow));
    const two = await bookJob(deps, jobData(open[3].id, mow, { street: "1 Main St." }));
    expect(two.ok).toBe(true);
    visits = (await ownerCalendar(deps)).days.flatMap((d) => d.items);
    const pitched = visits.filter((i) => i.kind === "visit" && i.job?.memberPitch);
    expect(pitched).toHaveLength(2);
    const pitch = pitched[0].kind === "visit" ? pitched[0].job!.memberPitch! : null;
    expect(pitch?.link).toMatch(/\/membership$/);
    const text = jobDoneText({
      name: "Pat Example",
      total: 80,
      plan: { label: "Weekly", factor: 0.9, link: "https://example.com/book" },
      member: pitch!,
    });
    expect(text).toContain(`from $${membershipFrom()} a month`);
    expect(text).toContain(`up to ${membershipMaxSqft().toLocaleString("en-US")} sq ft`);
    expect(text).toContain("Details and rules:");
    // One offer per text: the membership replaces the plan offer.
    expect(text).not.toContain("example.com/book");

    // Not offered to a home that is already a member.
    await ownerAddMember(deps, memberInput({ street: "1 Main St" }));
    visits = (await ownerCalendar(deps)).days.flatMap((d) => d.items);
    expect(visits.some((i) => i.kind === "visit" && i.job?.memberPitch)).toBe(false);
  });
});

describe("membership on service pages", () => {
  it("shows on the gutter and window pages, not on others", () => {
    if (!membership) return;
    expect(membershipCoversService("gutter-cleaning")).toBe(true);
    expect(membershipCoversService("window-cleaning")).toBe(true);
    expect(membershipCoversService("solar-panel-cleaning")).toBe(false);
  });
});

describe("member texts", () => {
  it("reminds, thanks and confirms in plain words", () => {
    const one = memberPaymentText({ name: "Robin Member", monthly: 109, dues: ["2027-01-09"] });
    expect(one).toContain("Hi Robin");
    expect(one).toContain("payment of $109 for the month starting Jan 9 is due");
    expect(one).toContain("already paid");
    const two = memberPaymentText({ name: "Robin", monthly: 109, dues: ["2026-12-09", "2027-01-09"] });
    expect(two).toContain("$218 of home care membership payments is due");
    expect(two).toContain("Dec 9 and Jan 9");

    expect(
      memberReceiptText({ name: "Robin", amount: 109, due: "2027-01-09", date: "2027-01-08", how: "Zelle" }),
    ).toContain("$109 home care membership payment for the month starting Jan 9, paid by Zelle on Jan 8");
    expect(
      memberReceiptText({ name: "Robin", amount: 109, due: "2027-01-09", date: "2027-01-08", how: "Cash" }),
    ).toContain("paid in cash on Jan 8");

    const welcome = memberWelcomeText({
      name: "Robin",
      monthly: 109,
      visits: [{ label: "Trash can cleaning, up to 3 cans, every 4 weeks", first: "2026-12-09" }],
      link: "https://example.com/membership",
    });
    expect(welcome).toContain("Trash can cleaning: Dec 9");
    expect(welcome).toContain("reply YES");

    expect(memberStopText({ name: "Robin", owed: 0 })).toContain("Nothing more is owed.");
    expect(memberStopText({ name: "Robin", owed: 40 })).toContain("$40");
  });
});
