import { describe, expect, it } from "vitest";
import { business } from "@config/business";
import { jobsDoneBy, membership, prepayYear, secondPlan } from "@config/offers";
import { candidateSlots } from "@/lib/booking";
import { jobSchema } from "@/lib/bookingSchema";
import { GIFT_CODE, normalizeGiftCode } from "@/lib/giftRules";
import {
  addGift,
  giftSchema,
  lookupGift,
  newGiftCode,
  ownerGifts,
  removeGift,
  spendGift,
} from "@/lib/gifts";
import {
  homeKey,
  prepaidUntil,
  prepayFor,
  unusedPrepaid,
  visitsInYear,
} from "@/lib/homePlans";
import { quoteJob, type JobInput } from "@/lib/jobPrice";
import { bookJob } from "@/lib/jobs";
import {
  membershipPlanYear,
  membershipRows,
  membershipRules,
  membershipShown,
} from "@/lib/membership";
import { indexableRoutes } from "@/lib/routes";
import { memoryStore, type PlanRecord } from "@/lib/store";
import {
  listOpenSlots,
  ownerCalendar,
  ownerStopPlan,
  type Deps,
  type Notice,
} from "@/lib/visits";

// Monday, December 7, 2026, 10:00 am in California.
const NOW = Date.parse("2026-12-07T18:00:00Z");

function setup(now = NOW) {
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
    now: () => now,
    newId: (prefix) => `${prefix}_${String(++n).padStart(20, "0")}`,
  };
  return { store, sent, deps };
}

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

const price = (input: JobInput) => {
  const r = quoteJob(input);
  if (!r.ok) throw new Error(r.error);
  return r.quote;
};

const lengthOf = (input: JobInput) => ({
  workMinutes: price(input).minutes,
  doneBy: jobsDoneBy,
});

const mow = { offer: "lawn-mowing", option: "small" };
const dryer = { offer: "dryer-vent-cleaning", qty: "1" };
const firstSlot = (input: JobInput) =>
  candidateSlots(business.booking!, NOW, lengthOf(input))[0];

/* ---------- Gift certificates ---------- */

const giftInput = {
  amount: 150,
  to: "Sam",
  from: "Alex",
  message: "Happy new home!",
  buyerPhone: "(510) 555-0199",
  paid: true,
} as const;

describe("gift certificates", () => {
  it("reads codes the way people type them", () => {
    expect(normalizeGiftCode("gift 7kqm 2xhp")).toBe("GIFT-7KQM-2XHP");
    expect(normalizeGiftCode("7KQM-2XHP")).toBe("GIFT-7KQM-2XHP");
    expect(normalizeGiftCode("GIFT-7KQM-2XH")).toBeNull();
    // No letters or digits that look alike.
    expect(normalizeGiftCode("GIFT-1KQM-2XHP")).toBeNull();
    expect(normalizeGiftCode("GIFT-OKQM-2XHP")).toBeNull();
    expect(newGiftCode()).toMatch(GIFT_CODE);
  });

  it("only issues a certificate once the buyer has paid", () => {
    expect(giftSchema.safeParse(giftInput).success).toBe(true);
    expect(giftSchema.safeParse({ ...giftInput, paid: false }).success).toBe(
      false,
    );
    expect(giftSchema.safeParse({ ...giftInput, amount: 5 }).success).toBe(
      false,
    );
    expect(
      giftSchema.safeParse({ ...giftInput, buyerPhone: "555" }).success,
    ).toBe(false);
  });

  it("issues, looks up, uses and deletes a certificate", async () => {
    const store = memoryStore();
    const made = await addGift(store, giftSchema.parse(giftInput), NOW);
    expect(made.ok).toBe(true);
    if (!made.ok) return;

    // The certificate's page never shows the buyer's phone.
    const pub = await lookupGift(store, made.code.toLowerCase());
    expect(pub).toEqual({
      code: made.code,
      amount: 150,
      balance: 150,
      to: "Sam",
      from: "Alex",
      message: "Happy new home!",
    });
    expect(JSON.stringify(pub)).not.toContain("555");

    expect(await spendGift(store, made.code, 200, "2026-12-10")).toMatchObject({
      ok: false,
    });
    expect(await spendGift(store, made.code, 40, "not a day")).toMatchObject({
      ok: false,
    });
    expect(await spendGift(store, made.code, 40, "2026-12-10")).toEqual({
      ok: true,
      balance: 110,
    });
    const [g] = await ownerGifts(store);
    expect(g.uses).toEqual([{ date: "2026-12-10", amount: 40 }]);
    expect(g.issued).toBe("2026-12-07");

    expect(await removeGift(store, made.code)).toEqual({ ok: true });
    expect(await lookupGift(store, made.code)).toBeNull();
  });

  it("never gives two certificates the same code", async () => {
    const store = memoryStore();
    const same = () => 0;
    const input = giftSchema.parse(giftInput);
    expect((await addGift(store, input, NOW, same)).ok).toBe(true);
    expect((await addGift(store, input, NOW, same)).ok).toBe(false);
    expect(await store.listGifts()).toHaveLength(1);
  });

  it("checks a code when a job is booked and tells both sides its balance", async () => {
    const { deps, store, sent } = setup();
    const slot = firstSlot({ offer: "dryer-vent-cleaning", qty: 1 });
    const bad = await bookJob(deps, jobData(slot.id, dryer, { gift: "GIFT-2222-3333" }));
    expect(bad).toEqual({ ok: false, error: "gift" });

    const made = await addGift(store, giftSchema.parse(giftInput), NOW);
    if (!made.ok) throw new Error("no gift");
    const r = await bookJob(
      deps,
      jobData(slot.id, dryer, { gift: made.code.replace(/-/g, " ") }),
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.job.gift).toEqual({ code: made.code, balance: 150 });
    // The balance comes off after the job, not when it is booked.
    expect(r.job.total).toBe(price({ offer: "dryer-vent-cleaning", qty: 1 }).total);
    expect(sent[0].text).toContain(made.code);
    expect(sent[1].text).toContain("$150 left");

    // A used-up certificate is refused.
    await spendGift(store, made.code, 150, "2026-12-07");
    const later = (await listOpenSlots(deps, lengthOf({ offer: "dryer-vent-cleaning", qty: 1 })))[0];
    expect(
      await bookJob(deps, jobData(later.id, dryer, { gift: made.code })),
    ).toEqual({ ok: false, error: "gift" });
  });
});

/* ---------- Second plan at the same home ---------- */

describe("second plan at the same home", () => {
  it("treats the same street and ZIP code as one home", () => {
    expect(homeKey({ street: "1 Main St.", zip: "94560-1234" })).toBe(
      homeKey({ street: "1 main st", zip: "94560" }),
    );
    expect(homeKey({ street: "1 Main St", zip: "94560" })).not.toBe(
      homeKey({ street: "11 Main St", zip: "94560" }),
    );
  });

  it("takes the saving off both plans, and puts it back when one stops", async () => {
    if (!secondPlan) return;
    const { deps, store, sent } = setup();
    const mowPrice = price({ ...mow, plan: "weekly" }).total;
    const a = await bookJob(
      deps,
      jobData(firstSlot(mow).id, { ...mow, plan: "weekly" }),
    );
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    expect(a.job.total).toBe(mowPrice);

    const dryerInput = { offer: "dryer-vent-cleaning", qty: 1 };
    const yearly = price({ ...dryerInput, plan: "yearly" }).total;
    const open = await listOpenSlots(deps, lengthOf(dryerInput));
    const b = await bookJob(
      deps,
      jobData(
        open[0].id,
        { ...dryer, plan: "yearly" },
        { street: "1 Main St.", phone: "510-555-0111" },
      ),
    );
    expect(b.ok).toBe(true);
    if (!b.ok) return;
    const off = Math.round((yearly * secondPlan.percent) / 100);
    expect(b.job.total).toBe(yearly - off);

    const plans = await store.listPlans();
    const mowPlan = plans.find((p) => p.offer === "lawn-mowing")!;
    const mowOff = Math.round((mowPrice * secondPlan.percent) / 100);
    expect(mowPlan.perVisit).toBe(mowPrice - mowOff);
    expect(mowPlan.fullPerVisit).toBe(mowPrice);
    const ownerEmail = sent.filter((m) => m.to === "owner").at(-1)!;
    expect(ownerEmail.text).toContain("Second plan");

    const cal = await ownerCalendar(deps);
    expect(cal.plans.find((p) => p.id === mowPlan.id)?.notes.join(" ")).toContain(
      `Second-plan saving: $${mowOff} off each visit`,
    );

    const dryerPlan = plans.find((p) => p.offer === "dryer-vent-cleaning")!;
    const stopped = await ownerStopPlan(deps, dryerPlan.id);
    expect(stopped.ok).toBe(true);
    expect(stopped.notes?.join(" ")).toContain("goes back to");
    const [left] = await store.listPlans();
    expect(left.perVisit).toBe(mowPrice);
    expect(left.fullPerVisit).toBeUndefined();
  });

  it("does not count a plan at another home", async () => {
    const { deps } = setup();
    await bookJob(deps, jobData(firstSlot(mow).id, { ...mow, plan: "weekly" }));
    const dryerInput = { offer: "dryer-vent-cleaning", qty: 1 };
    const open = await listOpenSlots(deps, lengthOf(dryerInput));
    const b = await bookJob(
      deps,
      jobData(open[0].id, { ...dryer, plan: "yearly" }, { street: "9 Elm St" }),
    );
    expect(b.ok && b.job.total).toBe(
      price({ ...dryerInput, plan: "yearly" }).total,
    );
  });
});

/* ---------- The first year paid up front ---------- */

describe("paying for the first year up front", () => {
  it("counts a year's visits and takes the saving off each", () => {
    expect(visitsInYear(1)).toBe(52);
    expect(visitsInYear(13)).toBe(4);
    expect(visitsInYear(26)).toBe(2);
    expect(visitsInYear(52)).toBe(1);
    if (!prepayYear) return;
    const each = 100 - Math.round(prepayYear.percent);
    expect(prepayFor(100, 26)).toEqual({ visits: 2, perVisit: each, total: each * 2 });
    expect(prepaidUntil("2026-12-07", 2, 26)).toBe("2027-06-07");
  });

  it("books a prepaid plan, shows its repeats as paid and owes a refund for the rest", async () => {
    if (!prepayYear) return;
    const { deps, store, sent } = setup();
    const mowPrice = price({ ...mow, plan: "weekly" }).total;
    const each = mowPrice - Math.round((mowPrice * prepayYear.percent) / 100);
    const r = await bookJob(
      deps,
      jobData(firstSlot(mow).id, { ...mow, plan: "weekly" }, { prepay: "yes" }),
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.job.total).toBe(each);
    expect(r.job.prepaid).toEqual({ visits: 52, perVisit: each, total: each * 52 });

    const [plan] = await store.listPlans();
    expect(plan.prepaid).toMatchObject({ visits: 52, perVisit: each });
    expect(sent[0].text).toContain("paid up front");

    const cal = await ownerCalendar(deps);
    const repeats = cal.days.flatMap((d) =>
      d.items.filter((i) => i.kind === "repeat"),
    );
    expect(repeats.length).toBeGreaterThan(0);
    for (const x of repeats)
      expect(x).toMatchObject({ prepaid: true, total: 0 });

    // Nothing is owed back before the first visit, since the year is paid then.
    expect(unusedPrepaid(plan, plan.firstDate)).toBeNull();
    // Two weeks in, two visits are done and fifty are left.
    const twoWeeks = unusedPrepaid(plan, "2026-12-20");
    if (plan.firstDate === "2026-12-07")
      expect(twoWeeks).toEqual({ visits: 50, refund: 50 * each });
  });

  it("ignores the box for a job without a plan", async () => {
    const { deps } = setup();
    const slot = firstSlot({ offer: "dryer-vent-cleaning", qty: 1 });
    const r = await bookJob(deps, jobData(slot.id, dryer, { prepay: "yes" }));
    expect(r.ok && r.job.prepaid).toBeFalsy();
  });

  it("works out the refund for a plan stopped partway", () => {
    const plan = {
      firstDate: "2026-12-07",
      everyWeeks: 26,
      prepaid: { visits: 2, perVisit: 95, total: 190, until: "2027-06-07" },
    } as PlanRecord;
    expect(unusedPrepaid(plan, "2026-12-07")).toBeNull();
    expect(unusedPrepaid(plan, "2027-01-15")).toEqual({ visits: 1, refund: 95 });
    expect(unusedPrepaid(plan, "2027-06-08")).toBeNull();
  });
});

/* ---------- Home care membership ---------- */

describe("home care membership", () => {
  it("prices every visit it covers from a real plan", () => {
    if (!membership) return;
    const rows = membershipRows();
    expect(rows).toHaveLength(membership.visits.length);
    for (const r of rows) {
      expect(r.perVisit, r.offer).toBeGreaterThan(0);
      expect(r.year).toBe(r.perVisit * r.perYear);
    }
    expect(membershipPlanYear(rows)).toBe(
      rows.reduce((s, r) => s + r.year, 0),
    );
  });

  it("is listed for search engines while it is offered", () => {
    const listed = indexableRoutes().some((r) => r.path === "/membership");
    expect(listed).toBe(membershipShown());
    if (membership) expect(membershipShown()).toBe(true);
  });

  it("states the price, how it is paid and how to stop", () => {
    if (!membership) return;
    const rules = membershipRules().join(" ");
    for (const s of membership.sizes)
      expect(rules).toContain(
        `$${s.monthly} a month for homes up to ${s.maxSqft.toLocaleString("en-US")} square feet`,
      );
    expect(rules).toContain("Nothing is charged to a card automatically");
    expect(rules).toContain("stop at any time");
    expect(rules).toContain("at least 30 days");
    // No card processor: nothing about online sign-up or cancel links.
    expect(rules).not.toMatch(/online|link/i);
  });
});
