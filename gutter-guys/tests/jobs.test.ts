import { describe, expect, it } from "vitest";
import { business } from "@config/business";
import {
  homeZones,
  jobsDoneBy,
  neighborDiscount,
  offers,
  onHold,
  tripFees,
} from "@config/offers";
import { candidateSlots, localParts } from "@/lib/booking";
import { jobSchema, visitSchema } from "@/lib/bookingSchema";
import {
  defaultInput,
  fromPrice,
  inSeason,
  planAllowed,
  priceLines,
  priceText,
  quoteJob,
  seasonText,
  sameVisitExtras,
  serviceFromPrice,
  type JobInput,
} from "@/lib/jobPrice";
import { bookJob, neighborToken, readNeighborToken } from "@/lib/jobs";
import { memoryStore } from "@/lib/store";
import {
  bookVisit,
  cancelByToken,
  listOpenSlots,
  ownerCalendar,
  type Deps,
  type Notice,
} from "@/lib/visits";
import { zipZone, zoneMiles } from "@/lib/zipZones";

const NEWARK = "94560"; // zone 1
const PETALUMA = "94952"; // zone 2
const SACRAMENTO = "95814"; // zone 3

/* ---------- ZIP code zones ---------- */

describe("travel zones by ZIP code", () => {
  it("puts nearby, farther and far ZIP codes in the right zone", () => {
    expect(zipZone(NEWARK)).toBe(1);
    expect(zipZone("95030")).toBe(1); // Los Gatos
    expect(zipZone(PETALUMA)).toBe(2);
    expect(zipZone(SACRAMENTO)).toBe(3);
  });

  it("returns null for ZIP codes outside the area or not real", () => {
    expect(zipZone("10001")).toBeNull();
    expect(zipZone("00000")).toBeNull();
    expect(zipZone("abc")).toBeNull();
  });

  it("has a trip fee for every zone, growing with distance", () => {
    expect(zoneMiles).toHaveLength(4);
    expect(tripFees[1]).toBe(0);
    expect(tripFees[2]).toBeLessThan(tripFees[3]);
    expect(tripFees[3]).toBeLessThan(tripFees[4]);
  });
});

/* ---------- Price engine ---------- */

const ok = (input: JobInput) => {
  const r = quoteJob(input);
  if (!r.ok) throw new Error(`expected a price, got ${r.error}`);
  return r.quote;
};

describe("job prices", () => {
  it("prices every offer's smallest job at its starting price", () => {
    for (const o of offers) {
      const m = o.measure;
      const input: JobInput = {
        ...defaultInput(o),
        ...(m.kind === "home" ? { sqft: 1000, stories: 1 } : {}),
        ...(m.kind === "count" || m.kind === "hours" ? { qty: m.min } : {}),
        ...(m.kind === "choice" ? { option: m.options[0].id } : {}),
        extras: {},
        plan: o.planOnly ? o.plans![0].id : "",
      };
      const q = ok(input);
      expect(q.total, o.id).toBeGreaterThan(0);
      if (!o.planOnly) expect(q.total, o.id).toBe(fromPrice(o));
      expect(q.minutes % 15, o.id).toBe(0);
    }
  });

  it("prices a gutter cleaning by size and stories, with extras and the package discount", () => {
    const q = ok({
      offer: "gutter-cleaning",
      sqft: 2000,
      stories: 2,
      extras: { "downspout-flushing": 4, "roof-edge-debris-removal": 1 },
      zip: NEWARK,
    });
    const rate = business.pricing.perSqFt[2];
    expect(q.lines[0].amount).toBe(Math.round(2000 * rate));
    const off = q.lines.find((l) => l.label.startsWith("Rainy-season package"));
    expect(off?.amount).toBeLessThan(0);
    expect(q.zone).toBe(1);
    expect(q.tripFee).toBe(0);
    expect(q.total).toBe(q.lines.reduce((s, l) => s + l.amount, 0));
  });

  it("adds the trip fee once for farther ZIP codes", () => {
    const near = ok({ offer: "dryer-vent-cleaning", qty: 1, zip: NEWARK });
    const far = ok({ offer: "dryer-vent-cleaning", qty: 1, zip: SACRAMENTO });
    expect(far.tripFee).toBe(tripFees[3]);
    expect(far.total - near.total).toBe(tripFees[3]);
  });

  it("raises small jobs to the minimum", () => {
    const q = ok({ offer: "gutter-cleaning", sqft: 400, stories: 1 });
    expect(q.minimumApplied).toBe(true);
    expect(q.total).toBe(offers[0].minimum);
  });

  it("takes the plan discount off each visit", () => {
    const once = ok({ offer: "trash-can-cleaning", qty: 2, zip: NEWARK });
    const plan = ok({
      offer: "trash-can-cleaning",
      qty: 2,
      plan: "every-4-weeks",
      zip: NEWARK,
    });
    expect(plan.plan?.everyWeeks).toBe(4);
    expect(plan.total).toBeLessThan(once.total);
  });

  it("refuses bad input instead of guessing", () => {
    expect(quoteJob({ offer: "nope" })).toEqual({ ok: false, error: "offer" });
    expect(
      quoteJob({ offer: "gutter-cleaning", sqft: 50, stories: 1 }),
    ).toEqual({ ok: false, error: "size" });
    expect(
      quoteJob({ offer: "dryer-vent-cleaning", qty: 1, zip: "10001" }),
    ).toEqual({ ok: false, error: "zone" });
    expect(
      quoteJob({
        offer: "gutter-cleaning",
        sqft: 1500,
        stories: 1,
        extras: { "downspout-flushing": 999 },
      }),
    ).toEqual({ ok: false, error: "extra" });
    // Extras the job does not have are ignored, never charged.
    expect(
      ok({ offer: "dryer-vent-cleaning", qty: 1, extras: { fake: 1 } }).total,
    ).toBe(ok({ offer: "dryer-vent-cleaning", qty: 1 }).total);
    // Plan-only offers need a plan.
    expect(quoteJob({ offer: "dog-waste-pickup", qty: 1 })).toMatchObject({
      ok: false,
    });
  });

  it("keeps frequent plans for homes near the base, and twice a year for all", () => {
    const weekly = offers
      .find((o) => o.id === "lawn-mowing")!
      .plans!.find((p) => p.everyWeeks === 1)!;
    const twice = offers[0].plans!.find((p) => p.everyWeeks === 26)!;
    expect(planAllowed(weekly, homeZones[0])).toBe(true);
    expect(planAllowed(weekly, 2)).toBe(false);
    expect(planAllowed(twice, 4)).toBe(true);
    expect(
      quoteJob({
        offer: "lawn-mowing",
        option: "small",
        plan: "weekly",
        zip: PETALUMA,
      }),
    ).toEqual({ ok: false, error: "plan_zone" });
  });

  it("describes prices in words with the same numbers", () => {
    const solar = offers.find((o) => o.id === "solar-panel-cleaning")!;
    const l = priceLines(solar);
    expect(l.basis[0]).toContain("$8 per panel");
    expect(l.plans[0]).toContain("10% off");
    expect(priceText(1.1)).toBe("$1.10");
    expect(priceText(8)).toBe("$8");
    expect(serviceFromPrice("soft-washing")).toBe(
      Math.min(
        ...offers.filter((o) => o.service === "soft-washing").map(fromPrice),
      ),
    );
    expect(serviceFromPrice("gutter-repair")).toBeNull();
  });
});

/* ---------- Booking jobs against an in-memory database ---------- */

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
  zip: NEWARK,
  notes: "",
  consent: "yes",
  company: "",
};

const jobData = (
  slot: string,
  job: Record<string, unknown>,
  extra: Record<string, unknown> = {},
) => jobSchema.parse({ kind: "job", job, slot, ...contact, ...extra });

describe("booking jobs online", () => {
  const live = business.booking!;
  const dryer = { offer: "dryer-vent-cleaning", qty: "1" };
  const dryerLength = {
    workMinutes: ok({ offer: "dryer-vent-cleaning", qty: 1 }).minutes,
    doneBy: jobsDoneBy,
  };
  const slots = candidateSlots(live, NOW, dryerLength);
  const first = slots[0];

  it("takes off the running promotion that saves the most, once", async () => {
    const { deps, sent, store } = setup();
    const base = ok({
      offer: "dryer-vent-cleaning",
      qty: 1,
      zip: NEWARK,
    }).total;
    const promo = (
      n: string,
      headline: string,
      starts: string,
      ends: string,
    ) => ({
      id: `p_${n.repeat(20)}`,
      headline,
      body: "",
      link: "book",
      starts,
      ends,
      place: "both" as const,
      addedAt: Number(n),
    });
    await store.putPromo({
      ...promo("1", "$20 off any job", "2026-12-01", "2026-12-31"),
      off: { kind: "dollars", amount: 20 },
    });
    await store.putPromo({
      ...promo("2", "10% off", "2026-12-01", "2026-12-31"),
      off: { kind: "percent", amount: 10 },
    });
    // Over already, and one for another job: neither counts.
    await store.putPromo({
      ...promo("3", "$100 off", "2026-11-01", "2026-11-30"),
      off: { kind: "dollars", amount: 100 },
    });
    await store.putPromo({
      ...promo("4", "$90 off windows", "2026-12-01", "2026-12-31"),
      off: { kind: "dollars", amount: 90, offer: "window-cleaning" },
    });
    const r = await bookJob(deps, jobData(first.id, dryer));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const off = Math.max(20, Math.round(base / 10));
    expect(r.job.total).toBe(base - off);
    expect(r.job.savings).toEqual([
      { label: "Promotion: $20 off any job", amount: off },
    ]);
    const visit = [...store.dump().visits.values()][0];
    expect(visit.job?.promoOff).toBe(off);
    expect(sent[0].text).toContain("Promotion: $20 off any job");
  });

  it("books at the server's price and emails both sides", async () => {
    const { deps, sent, store } = setup();
    const r = await bookJob(deps, jobData(first.id, dryer));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const expected = ok({ offer: "dryer-vent-cleaning", qty: 1, zip: NEWARK });
    expect(r.job.total).toBe(expected.total);
    expect(store.dump().visits.size).toBe(1);
    const [owner, customer] = sent;
    expect(owner.to).toBe("owner");
    expect(owner.text).toContain(priceText(expected.total));
    expect(customer.to).toBe("pat@example.com");
    expect(customer.text).toContain("/quote/manage#");
    if (neighborDiscount > 0)
      expect(customer.text).toContain("/book?neighbor=");
    const prep = offers.find((o) => o.id === "dryer-vent-cleaning")?.prep;
    if (prep) expect(customer.text).toContain(`Before we come: ${prep}`);
  });

  it("tells customers how to get ready for every job", () => {
    for (const o of offers) {
      expect(o.prep, o.id).toBeTruthy();
      expect(o.prep!.length, o.id).toBeLessThan(160);
    }
  });

  it("holds the job's time so the same window cannot be booked twice", async () => {
    const { deps } = setup();
    expect((await bookJob(deps, jobData(first.id, dryer))).ok).toBe(true);
    const again = await bookJob(deps, jobData(first.id, dryer));
    expect(again).toMatchObject({ ok: false });
    if (!again.ok) expect(["slot_taken", "slot_gone"]).toContain(again.error);
  });

  it("only offers windows that leave time to finish in daylight", async () => {
    const { deps } = setup();
    const work = 8 * 60;
    const open = await listOpenSlots(deps, {
      workMinutes: work,
      doneBy: jobsDoneBy,
    });
    expect(open.length).toBeGreaterThan(0);
    const [h, m] = jobsDoneBy.split(":").map(Number);
    const all = candidateSlots(live, NOW);
    for (const o of open) {
      const s = all.find((x) => x.id === o.id)!;
      const t = localParts(s.start, live.timeZone).time;
      const [sh, sm] = t.split(":").map(Number);
      expect(sh * 60 + sm + work).toBeLessThanOrEqual(h * 60 + m);
    }
  });

  it("refuses jobs too long for one day, ZIP codes outside the area and far frequent plans", async () => {
    const { deps } = setup();
    const huge = await bookJob(
      deps,
      jobData(first.id, {
        offer: "house-soft-wash",
        sqft: "10000",
        stories: "3",
      }),
    );
    expect(huge).toEqual({ ok: false, error: "too_long" });
    const far = await bookJob(deps, jobData(first.id, dryer, { zip: "10001" }));
    expect(far).toEqual({ ok: false, error: "outside_area" });
    const weekly = await bookJob(
      deps,
      jobData(
        first.id,
        { offer: "lawn-mowing", option: "small", plan: "weekly" },
        { zip: PETALUMA, city: "Petaluma" },
      ),
    );
    expect(weekly).toEqual({ ok: false, error: "plan_zone" });
  });

  it("saves a repeat plan, shows its repeats to the owner, and stops it with the cancel link", async () => {
    const { deps, store } = setup();
    const mowLength = {
      workMinutes: ok({ offer: "lawn-mowing", option: "small" }).minutes,
      doneBy: jobsDoneBy,
    };
    const slot = candidateSlots(live, NOW, mowLength)[0];
    const r = await bookJob(
      deps,
      jobData(slot.id, {
        offer: "lawn-mowing",
        option: "small",
        plan: "weekly",
      }),
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.job.plan?.label).toBe("Every week");
    expect(await store.listPlans()).toHaveLength(1);

    const cal = await ownerCalendar(deps);
    expect(cal.plans).toHaveLength(1);
    const repeats = cal.days.flatMap((d) =>
      d.items.filter((i) => i.kind === "repeat"),
    );
    expect(repeats.length).toBeGreaterThan(0);

    // A repeat visit is busy time: the same window a week later is not open.
    const nextWeek = candidateSlots(live, NOW, mowLength).find(
      (s) => s.start === slot.start + 7 * 24 * 3_600_000,
    );
    const open = (await listOpenSlots(deps, mowLength)).map((s) => s.id);
    if (nextWeek) expect(open).not.toContain(nextWeek.id);

    const c = await cancelByToken(deps, r.token);
    expect(c).toEqual({ ok: true, planStopped: true });
    expect(await store.listPlans()).toHaveLength(0);
  });

  it("gives both neighbors the deal on the same day in the same ZIP code", async () => {
    if (!neighborDiscount) return;
    const { deps, store } = setup();
    const a = await bookJob(deps, jobData(first.id, dryer));
    expect(a.ok).toBe(true);
    if (!a.ok || !a.neighbor) return;
    expect(readNeighborToken("test-secret", a.neighbor)).toBe(
      "v_00000000000000000001",
    );
    expect(readNeighborToken("other-secret", a.neighbor)).toBeNull();

    const later = slots.find(
      (s) => s.date === first.date && s.start >= first.blockEnd,
    )!;
    const b = await bookJob(
      deps,
      jobData(later.id, dryer, { neighbor: a.neighbor, street: "3 Main St" }),
    );
    expect(b.ok).toBe(true);
    if (!b.ok) return;
    expect(b.job.total).toBe(a.job.total - neighborDiscount);
    const ref = await store.getVisit("v_00000000000000000001");
    expect(ref?.job?.neighborOff).toBe(neighborDiscount);

    // Another ZIP code gets no deal.
    const otherDay = slots.find((s) => s.date !== first.date)!;
    const c = await bookJob(
      deps,
      jobData(otherDay.id, dryer, {
        neighbor: neighborToken("test-secret", "v_00000000000000000001"),
        zip: "94538",
      }),
    );
    expect(c.ok && c.job.total).toBe(a.job.total);
  });
});

describe("quote visits stay near the base", () => {
  it("refuses a quote visit for a far ZIP code", async () => {
    const { deps } = setup();
    const live = business.booking!;
    const slot = candidateSlots(live, NOW)[0];
    const r = await bookVisit(
      deps,
      visitSchema.parse({
        services: ["gutter-cleaning"],
        slot: slot.id,
        ...contact,
        zip: SACRAMENTO,
        city: "Sacramento",
      }),
    );
    expect(r).toEqual({ ok: false, error: "outside_visit_zone" });
  });
});

describe("same-visit extras", () => {
  it("lists the cheaper add-ons for a gutter cleaning, priced from config", () => {
    const gutter = offers.find((o) => o.id === "gutter-cleaning")!;
    const windows = gutter.extras.find(
      (e) => e.id === "windows-outside-same-visit",
    )!;
    expect(sameVisitExtras(gutter)).toContainEqual({
      name: "Outside window cleaning",
      price: `${priceText(windows.price)} a window`,
    });
  });

  it("each same-visit price is below the job on its own", () => {
    const outside = offers.find((o) => o.id === "window-cleaning-outside")!;
    const gutter = offers.find((o) => o.id === "gutter-cleaning")!;
    const windows = gutter.extras.find(
      (e) => e.id === "windows-outside-same-visit",
    )!;
    expect(outside.measure.kind).toBe("count");
    if (outside.measure.kind === "count")
      expect(windows.price).toBeLessThan(outside.measure.each);
  });

  it("is empty for a job with none", () => {
    const solar = offers.find((o) => o.service === "solar-panel-cleaning")!;
    expect(sameVisitExtras(solar)).toEqual([]);
  });
});

describe("move-in special", () => {
  const offer = offers.find((o) => o.id === "move-in-special")!;
  const total = (input: JobInput) => {
    const q = quoteJob(input);
    if (!q.ok) throw new Error(q.error);
    return q.quote;
  };
  const special = (sqft: number, stories: number) =>
    total({ offer: offer.id, sqft, stories, extras: {} });
  const separately = (sqft: number, stories: number) =>
    total({ offer: "gutter-cleaning", sqft, stories, extras: {} }).total +
    total({ offer: "window-cleaning", qty: 20, extras: {} }).total +
    total({ offer: "dryer-vent-cleaning", qty: 1, extras: {} }).total +
    total({ offer: "driveway-cleaning", option: "two-car", extras: {} }).total +
    total({ offer: "trash-can-cleaning", qty: 3, extras: {} }).total;

  it("is $750 for homes up to 2,000 sq ft on one or two stories", () => {
    for (const [sqft, stories] of [
      [1000, 1],
      [1500, 2],
      [2000, 1],
      [2000, 2],
    ]) {
      const q = special(sqft, stories);
      expect(q.total, `${sqft} ${stories}`).toBe(750);
      expect(q.minimumApplied).toBe(false);
      expect(q.lines).toHaveLength(1);
    }
    expect(fromPrice(offer)).toBe(750);
    expect(priceLines(offer).basis[0]).toBe(
      "$750 for homes up to 2,000 sq ft on one or two stories",
    );
    expect(separately(2000, 2)).toBe(868);
  });

  it("always costs less than booking each job on its own", () => {
    for (let sqft = 800; sqft <= 6000; sqft += 100)
      for (const stories of [1, 2, 3])
        expect(
          special(sqft, stories).total,
          `${sqft} sq ft, ${stories} stories`,
        ).toBeLessThan(separately(sqft, stories));
    expect(special(3000, 2).total).toBeGreaterThan(750);
  });

  it("charges the single-job price for anything more", () => {
    const extra = (id: string) => offer.extras.find((e) => e.id === id)!;
    const windows = offers.find((o) => o.id === "window-cleaning")!.measure;
    const drive = offers.find((o) => o.id === "driveway-cleaning")!;
    const sizes = drive.measure.kind === "choice" ? drive.measure.options : [];
    const price = (id: string) => sizes.find((o) => o.id === id)!.price;
    expect(extra("more-windows").price).toBe(
      windows.kind === "count" ? windows.each : NaN,
    );
    expect(extra("three-car-driveway").price).toBe(
      price("three-car") - price("two-car"),
    );
    expect(extra("more-cans").price).toBe(
      drive.extras.find((e) => e.id === "trash-cans-same-visit")!.price,
    );
  });
});

/* ---------- Dumpster area cleaning ---------- */

describe("dumpster area cleaning", () => {
  // Prices Jacob approved on Dec 7, 2026.
  const price = (input: Partial<JobInput>) =>
    ok({
      offer: "dumpster-area-cleaning",
      option: "one-or-two",
      extras: {},
      zip: NEWARK,
      ...input,
    } as JobInput).total;

  it("charges the approved prices", () => {
    expect(price({})).toBe(249);
    expect(price({ option: "three-or-four" })).toBe(349);
    expect(price({ extras: { "wash-out": 2 } })).toBe(249 + 2 * 75);
    expect(price({ extras: { "heavy-grease": 1 } })).toBe(249 + 50);
  });

  it("is about half on the every-4-weeks plan", () => {
    expect(price({ plan: "every-4-weeks" })).toBe(129);
    expect(price({ option: "three-or-four", plan: "every-4-weeks" })).toBe(181);
  });

  it("is a set price now, not a photo quote", () => {
    expect(business.pricing.quotedOnSite).not.toContain(
      "dumpster-area-cleaning",
    );
    expect(offers.find((o) => o.id === "dumpster-area-cleaning")?.service).toBe(
      "dumpster-area-cleaning",
    );
  });
});

/* ---------- Jobs added Dec 8, 2026 ---------- */

describe("jobs added Dec 8, 2026", () => {
  const ids = [
    "window-screens",
    "downspout-extensions",
    "fence-staining",
    "deck-staining",
    "tv-mounting",
    "handyman-hours",
    "trash-can-valet",
    "asphalt-sealcoating",
    "concrete-sealing",
  ];
  const price = (input: Partial<JobInput> & { offer: string }) =>
    ok({ extras: {}, zip: NEWARK, ...input } as JobInput).total;

  it("are bookable, with bird-proofing held back", () => {
    for (const id of ids) expect(offers.map((o) => o.id)).toContain(id);
    expect(offers.map((o) => o.id)).not.toContain("solar-bird-proofing");
    expect(onHold.map((o) => o.id)).toContain("solar-bird-proofing");
  });

  it("charge the set prices", () => {
    expect(price({ offer: "window-screens", qty: 1 })).toBe(99);
    expect(
      price({ offer: "window-screens", qty: 4, extras: { "new-frame": 1 } }),
    ).toBe(4 * 35 + 25);
    expect(price({ offer: "downspout-extensions", qty: 4 })).toBe(140);
    expect(price({ offer: "fence-staining", qty: 60 })).toBe(300);
    expect(
      price({ offer: "fence-staining", qty: 100, extras: { "both-sides": 1 } }),
    ).toBe(900);
    expect(price({ offer: "deck-staining", qty: 200 })).toBe(500);
    expect(price({ offer: "tv-mounting", qty: 2 })).toBe(129 + 99);
    expect(price({ offer: "handyman-hours", qty: 2 })).toBe(150);
    expect(
      price({ offer: "trash-can-valet", option: "up-to-3", plan: "weekly" }),
    ).toBe(10);
    expect(
      price({
        offer: "gutter-cleaning",
        sqft: 2000,
        stories: 1,
        extras: { "downspout-extensions": 4 },
      }),
    ).toBe(Math.round(2000 * business.pricing.perSqFt[1]) + 140);
  });

  it("charge the set sealing prices", () => {
    expect(price({ offer: "asphalt-sealcoating", option: "two-car" })).toBe(
      279,
    );
    expect(
      price({
        offer: "asphalt-sealcoating",
        option: "three-car",
        extras: { "oil-primer": 1, "crack-filling": 1 },
      }),
    ).toBe(369 + 25 + 49);
    expect(price({ offer: "concrete-sealing", option: "one-car" })).toBe(199);
  });

  it("can be booked at any price, up to one day's work at the largest size", () => {
    const clock = (t: string) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m;
    };
    const starts = business.booking?.startTimes ?? [];
    const day = clock(jobsDoneBy) - Math.min(...starts.map(clock));
    const sized = [...offers.filter((o) => ids.includes(o.id)), ...onHold];
    for (const o of sized) {
      const m = o.measure;
      if (m.kind !== "count" && m.kind !== "hours") continue;
      const work =
        m.kind === "count"
          ? o.baseMinutes + m.minutesEach * m.max
          : o.baseMinutes + 60 * m.max;
      expect(Math.ceil(work / 15) * 15, o.id).toBeLessThanOrEqual(day);
    }
    // Over $1,000 is allowed now (Jacob, Dec 8, 2026).
    expect(price({ offer: "deck-staining", qty: 1000 })).toBe(2500);
    expect(price({ offer: "fence-staining", qty: 200 })).toBe(1000);
  });
});

/* ---------- Holiday lights ---------- */

describe("holiday lights", () => {
  const hang = offers.find((o) => o.id === "holiday-light-hanging")!;
  const takeDown = offers.find((o) => o.id === "holiday-light-takedown")!;

  it("costs $3 a foot to hang ($199 at least) and $1 a foot to take down ($99 at least)", () => {
    expect(fromPrice(hang)).toBe(199);
    expect(fromPrice(takeDown)).toBe(99);
    expect(ok({ offer: hang.id, qty: 100, extras: {} }).total).toBe(300);
    expect(ok({ offer: hang.id, qty: 40, extras: {} }).total).toBe(199);
    expect(ok({ offer: takeDown.id, qty: 150, extras: {} }).total).toBe(150);
    expect(ok({ offer: takeDown.id, qty: 60, extras: {} }).total).toBe(99);
  });

  it("books hanging from November 1 to December 23 and takedown from December 26 to January 31", () => {
    expect(inSeason(hang, "2026-11-01")).toBe(true);
    expect(inSeason(hang, "2026-12-23")).toBe(true);
    expect(inSeason(hang, "2026-12-24")).toBe(false);
    expect(inSeason(hang, "2026-10-31")).toBe(false);
    expect(inSeason(takeDown, "2026-12-26")).toBe(true);
    expect(inSeason(takeDown, "2027-01-31")).toBe(true);
    expect(inSeason(takeDown, "2027-02-01")).toBe(false);
    expect(inSeason(takeDown, "2026-12-20")).toBe(false);
    expect(seasonText(hang)).toBe("November 1 to December 23");
    expect(seasonText(takeDown)).toBe("December 26 to January 31");
    expect(priceLines(takeDown).basis).toContain(
      "Booked December 26 to January 31",
    );
  });

  it("refuses a day outside the season on the server", async () => {
    const { deps } = setup();
    const length = {
      workMinutes: ok({ offer: takeDown.id, qty: 80, extras: {} }).minutes,
      doneBy: jobsDoneBy,
    };
    const all = candidateSlots(business.booking!, NOW, length);
    const early = all.find((s) => s.date < "2026-12-26")!;
    const late = all.find((s) => s.date >= "2026-12-26")!;
    const job = { offer: takeDown.id, qty: "80" };
    expect(await bookJob(deps, jobData(early.id, job))).toMatchObject({
      ok: false,
      error: "slot_gone",
    });
    expect((await bookJob(deps, jobData(late.id, job))).ok).toBe(true);
  });
});
