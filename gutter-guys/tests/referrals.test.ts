import { describe, expect, it } from "vitest";
import { business } from "@config/business";
import { jobsDoneBy, referral } from "@config/offers";
import { candidateSlots, localParts } from "@/lib/booking";
import { jobSchema } from "@/lib/bookingSchema";
import { quoteJob } from "@/lib/jobPrice";
import { bookJob } from "@/lib/jobs";
import { jobDoneText, planOfferLine } from "@/lib/ownerTexts";
import { REF_KEEP_DAYS, ownerReferrals, ownerUseCredit } from "@/lib/referrals";
import { memoryStore } from "@/lib/store";
import {
  listOpenSlots,
  ownerAddReminder,
  ownerCalendar,
  ownerCancel,
  type Deps,
  type Notice,
} from "@/lib/visits";

// Monday, December 7, 2026, 10:00 am in California.
const NOW = Date.parse("2026-12-07T18:00:00Z");
const live = business.booking!;

function setup() {
  const store = memoryStore();
  const sent: Notice[] = [];
  let n = 0;
  const deps: Deps = {
    store,
    linkSecret: "test-secret",
    notify: async (m) => {
      sent.push(m);
      return true;
    },
    now: () => NOW,
    newId: (prefix) => `${prefix}_${String(++n).padStart(20, "0")}`,
  };
  return { store, sent, deps };
}

const dryer = { offer: "dryer-vent-cleaning", qty: "1" };
const full = (() => {
  const q = quoteJob({ offer: "dryer-vent-cleaning", qty: 1, zip: "94560" });
  if (!q.ok) throw new Error(q.error);
  return q.quote;
})();
// One window a day, so test bookings never overlap.
const slots = candidateSlots(live, NOW, {
  workMinutes: full.minutes,
  doneBy: jobsDoneBy,
}).filter((s, i, all) => all.findIndex((x) => x.date === s.date) === i);

const person = (name: string, phone: string, street: string) => ({
  name,
  phone,
  email: `${name.split(" ")[0].toLowerCase()}@example.com`,
  street,
  city: "Newark",
  zip: "94560",
  notes: "",
  consent: "yes",
  company: "",
});
const pat = person("Pat Example", "(510) 555-0100", "1 Main St");
const sam = person("Sam Friend", "510-555-0199", "9 Oak St");

const book = (
  deps: Deps,
  slot: number,
  who: typeof pat,
  extra: Record<string, unknown> = {},
) =>
  bookJob(
    deps,
    jobSchema.parse({
      kind: "job",
      job: dryer,
      slot: slots[slot].id,
      ...who,
      ...extra,
    }),
  );

describe("friend referrals", () => {
  const cfg = referral;
  if (!cfg) return;
  const friendOff = Math.round((full.total * cfg.friendPercent) / 100);

  it("gives every customer a link, the friend a discount, and the customer a credit", async () => {
    const { deps, store, sent } = setup();
    const a = await book(deps, 0, pat);
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    expect(a.refCode).toMatch(/^r_[0-9a-f]{20}$/);
    expect(sent[1].text).toContain(`/book?ref=${a.refCode}`);
    expect(a.job.savings).toBeUndefined();

    const b = await book(deps, 1, sam, { ref: a.refCode });
    expect(b.ok).toBe(true);
    if (!b.ok) return;
    expect(b.job.total).toBe(full.total - friendOff);
    expect(b.job.savings).toEqual([
      { label: "Friend referral", amount: friendOff },
    ]);
    expect(sent[2].text).toContain("Referred by Pat Example");
    expect(b.refCode).not.toBe(a.refCode);

    const [owner] = (await ownerReferrals(store, NOW)).filter(
      (r) => r.code === a.refCode,
    );
    expect(owner).toMatchObject({ credits: 1, friends: 1 });
  });

  it("uses the credit on the customer's next booking, matched by phone", async () => {
    const { deps, store } = setup();
    const a = await book(deps, 0, pat);
    if (!a.ok) throw new Error("not booked");
    await book(deps, 1, sam, { ref: a.refCode });
    // Same person, phone typed differently.
    const again = await book(deps, 2, { ...pat, phone: "510.555.0100" });
    expect(again.ok).toBe(true);
    if (!again.ok) return;
    const off = Math.round((full.total * cfg.referrerPercent) / 100);
    expect(again.job.total).toBe(full.total - off);
    expect(again.refCode).toBe(a.refCode);
    expect((await store.getReferral(a.refCode!))?.credits).toBe(0);
  });

  it("gives nothing for using your own link or a made-up code", async () => {
    const { deps, store } = setup();
    const a = await book(deps, 0, pat);
    if (!a.ok) throw new Error("not booked");
    const self = await book(deps, 1, pat, { ref: a.refCode });
    expect(self.ok && self.job.total).toBe(full.total);
    const fake = await book(deps, 2, sam, { ref: "r_ffffffffffffffffffff" });
    expect(fake.ok && fake.job.total).toBe(full.total);
    expect((await store.getReferral(a.refCode!))?.credits).toBe(0);
  });

  it("takes the credit back when the friend cancels", async () => {
    const { deps, store } = setup();
    const a = await book(deps, 0, pat);
    if (!a.ok) throw new Error("not booked");
    await book(deps, 1, sam, { ref: a.refCode });
    const visits = [...store.dump().visits.values()];
    const friendVisit = visits.find((v) => v.name === sam.name)!;
    await ownerCancel(deps, friendVisit.id);
    expect((await store.getReferral(a.refCode!))?.credits).toBe(0);
  });

  it("lets the owner use a credit by hand, and forgets idle records after a year", async () => {
    const { deps, store } = setup();
    const a = await book(deps, 0, pat);
    if (!a.ok) throw new Error("not booked");
    await book(deps, 1, sam, { ref: a.refCode });
    expect(await ownerUseCredit(store, a.refCode!)).toEqual({ ok: true });
    expect(await ownerUseCredit(store, a.refCode!)).toEqual({ ok: false });
    expect(await ownerUseCredit(store, "nope")).toEqual({ ok: false });

    const later = NOW + (REF_KEEP_DAYS + 1) * 86_400_000;
    await ownerReferrals(store, later);
    expect(await store.listReferrals()).toHaveLength(0);
  });
});

describe("days we are already nearby", () => {
  it("marks days with a job in the same ZIP code, and nothing else", async () => {
    const { deps } = setup();
    await book(deps, 1, pat);
    const job = { workMinutes: full.minutes, doneBy: jobsDoneBy };
    const same = await listOpenSlots(deps, job, "94560");
    const near = new Set(same.filter((s) => s.nearby).map((s) => s.date));
    expect([...near]).toEqual([slots[1].date]);
    const other = await listOpenSlots(deps, job, "94536");
    expect(other.some((s) => s.nearby)).toBe(false);
    const none = await listOpenSlots(deps, job);
    expect(none.some((s) => s.nearby)).toBe(false);
    // Only the date is shared, never who or where.
    expect(JSON.stringify(same)).not.toMatch(/Pat|Main St|555/);
  });
});

describe("owner page extras", () => {
  it("adds a customer to Due again by hand, checking the input", async () => {
    const { deps, store } = setup();
    const today = localParts(NOW, live.timeZone).date;
    const ok = await ownerAddReminder(deps, {
      name: "Lee Phone",
      phone: "(510) 555-0111",
      offer: "gutter-cleaning",
      date: today,
    });
    expect(ok).toEqual({ ok: true, dueMonth: "December 2027" });
    expect(await store.listReminders()).toHaveLength(1);
    for (const bad of [
      { name: "", phone: "5105550111", offer: "gutter-cleaning", date: today },
      { name: "A", phone: "123", offer: "gutter-cleaning", date: today },
      { name: "A", phone: "5105550111", offer: "yard-work", date: today },
      { name: "A", phone: "5105550111", offer: "gutter-cleaning", date: "x" },
    ])
      expect((await ownerAddReminder(deps, bad)).ok).toBe(false);
  });

  it("sums this month's online jobs and the plans' monthly value", async () => {
    const { deps } = setup();
    await book(deps, 0, pat);
    const cal = await ownerCalendar(deps);
    const inMonth = slots[0].date.slice(0, 7) === "2026-12" ? 1 : 0;
    expect(cal.month.label).toBe("December 2026");
    expect(cal.month.jobs).toBe(inMonth);
    expect(cal.month.booked).toBe(inMonth * full.total);
    expect(cal.month.plansMonthly).toBe(0);
  });

  it("job done text thanks them and gives the total, with no review offer", () => {
    const t = jobDoneText({ name: "Sam Lee", total: 342 });
    expect(t).toMatch(/^Hi Sam, /);
    expect(t).toContain("Your total is $342.");
    expect(t).not.toMatch(/discount|% off|free/i);
    if (business.paymentNote)
      expect(t).toContain(`You can pay by ${business.paymentNote}.`);
    else expect(t).not.toContain("pay by");
  });
});

describe("offering a plan after a one-time job", () => {
  const visitsOf = async (deps: Deps) =>
    (await ownerCalendar(deps)).days
      .flatMap((d) => d.items)
      .filter((i) => i.kind === "visit");

  it("the Job done text offers the first plan, with the job, plan and ZIP filled in", async () => {
    const { deps } = setup();
    await book(deps, 0, pat);
    const [v] = await visitsOf(deps);
    const pitch = v.kind === "visit" ? v.job?.planPitch : undefined;
    expect(pitch).toMatchObject({ label: "Once a year", factor: 0.9 });
    expect(pitch?.link).toMatch(
      /\/book\?offer=dryer-vent-cleaning&plan=yearly&location=94560$/,
    );
    const t = jobDoneText({ name: pat.name, total: full.total, plan: pitch });
    expect(t).toContain(
      `If you want this once a year, each visit on a plan is 10% off, and you can stop any time: ${pitch?.link}`,
    );
  });

  it("offers nothing to a customer who is already on a plan", async () => {
    const { deps } = setup();
    await book(deps, 0, pat, { job: { ...dryer, plan: "yearly" } });
    const [v] = await visitsOf(deps);
    expect(v.kind === "visit" && v.job?.plan).toBeTruthy();
    expect(v.kind === "visit" ? v.job?.planPitch : "x").toBeUndefined();
  });

  it("plans at the one-time price offer the schedule, not a discount", () => {
    const t = planOfferLine({
      label: "Every 2 weeks",
      factor: 1,
      link: "https://example.com/book",
    });
    expect(t).toBe(
      "If you want this every 2 weeks, I can come back on the same day each time: https://example.com/book",
    );
  });
});
