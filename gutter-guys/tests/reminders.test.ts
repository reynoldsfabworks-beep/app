import { describe, expect, it } from "vitest";
import { business } from "@config/business";
import { jobsDoneBy, offers } from "@config/offers";
import {
  addDays,
  addMonths,
  candidateSlots,
  formatMonth,
  localParts,
} from "@/lib/booking";
import { jobSchema } from "@/lib/bookingSchema";
import { quoteJob } from "@/lib/jobPrice";
import { bookJob } from "@/lib/jobs";
import { dueAgainText } from "@/lib/ownerTexts";
import { memoryStore, type ReminderRecord } from "@/lib/store";
import {
  REMIND_AHEAD_DAYS,
  REMIND_KEEP_DAYS,
  ownerCalendar,
  ownerCancel,
  ownerReminderDone,
  type Deps,
  type Notice,
} from "@/lib/visits";

// Monday, December 7, 2026, 10:00 am in California.
const NOW = Date.parse("2026-12-07T18:00:00Z");
const live = business.booking!;
const today = localParts(NOW, live.timeZone).date;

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

/** The first open window long enough for this job. */
function firstSlot(job: Record<string, unknown>) {
  const q = quoteJob({ ...job, zip: contact.zip } as never);
  if (!q.ok) throw new Error(q.error);
  return candidateSlots(live, NOW, {
    workMinutes: q.quote.minutes,
    doneBy: jobsDoneBy,
  })[0];
}

const dryer = { offer: "dryer-vent-cleaning", qty: "1" };

describe("month arithmetic", () => {
  it("keeps the day of the month, or uses the month's last day", () => {
    expect(addMonths("2026-12-10", 12)).toBe("2027-12-10");
    expect(addMonths("2026-12-10", 6)).toBe("2027-06-10");
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2026-08-31", 6)).toBe("2027-02-28");
    expect(formatMonth("2027-12-10")).toBe("December 2027");
  });
});

describe("due-again reminders", () => {
  it("are offered for jobs that come due again, at sensible intervals", () => {
    const due = offers.filter((o) => o.remindMonths);
    expect(due.map((o) => o.id)).toContain("gutter-cleaning");
    expect(due.map((o) => o.id)).toContain("window-cleaning");
    for (const o of due) {
      expect(o.remindMonths, o.id).toBeGreaterThanOrEqual(3);
      expect(o.remindMonths, o.id).toBeLessThanOrEqual(24);
      expect(o.planOnly, o.id).toBeFalsy();
    }
  });

  it("are saved only when ticked, with no address or email, and both emails say so", async () => {
    const slot = firstSlot(dryer);
    const { deps, sent, store } = setup();
    const r = await bookJob(deps, jobData(slot.id, dryer, { remind: "yes" }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const month = formatMonth(addMonths(slot.date, 12));
    expect(r.remindAround).toBe(month);
    const [saved] = await store.listReminders();
    expect(saved).toMatchObject({
      offer: "dryer-vent-cleaning",
      job: "Dryer vent cleaning",
      name: contact.name,
      phone: contact.phone,
      lastDate: slot.date,
      due: addMonths(slot.date, 12),
    });
    expect(JSON.stringify(saved)).not.toContain(contact.street);
    expect(JSON.stringify(saved)).not.toContain(contact.email);
    expect(sent[0].text).toContain(`wants a text when it is due again`);
    expect(sent[0].text).toContain("asked for a reminder text");
    expect(sent[1].text).toContain(`We will send it around ${month}`);

    const plain = setup();
    const p = await bookJob(plain.deps, jobData(slot.id, dryer));
    expect(p.ok && p.remindAround).toBeFalsy();
    expect(await plain.store.listReminders()).toHaveLength(0);
    expect(plain.sent[0].text).not.toContain("Reminder:");
    expect(plain.sent[1].text).not.toContain("Reminder:");
  });

  it("are skipped with a repeat plan and for jobs that do not come due", async () => {
    const withPlan = { ...dryer, plan: "yearly" };
    const a = setup();
    const r = await bookJob(
      a.deps,
      jobData(firstSlot(withPlan).id, withPlan, { remind: "yes" }),
    );
    expect(r.ok).toBe(true);
    expect(await a.store.listReminders()).toHaveLength(0);

    const yard = { offer: "yard-work", qty: "2" };
    const b = setup();
    const y = await bookJob(
      b.deps,
      jobData(firstSlot(yard).id, yard, { remind: "yes" }),
    );
    expect(y.ok).toBe(true);
    expect(await b.store.listReminders()).toHaveLength(0);
  });

  it("are deleted when the booking is cancelled", async () => {
    const { deps, store } = setup();
    const r = await bookJob(
      deps,
      jobData(firstSlot(dryer).id, dryer, { remind: "yes" }),
    );
    expect(r.ok).toBe(true);
    const [saved] = await store.listReminders();
    expect((await ownerCancel(deps, saved.id)).ok).toBe(true);
    expect(await store.listReminders()).toHaveLength(0);
  });

  it("show on the owner page a few weeks early, and old unsent ones are deleted", async () => {
    const { deps, store } = setup();
    const reminder = (n: number, due: string): ReminderRecord => ({
      id: `v_${String(n).padStart(20, "0")}`,
      offer: "window-cleaning",
      job: "Window cleaning",
      name: `Customer ${n}`,
      phone: "(510) 555-0100",
      lastDate: addMonths(due, -6),
      due,
      createdAt: 0,
    });
    await store.putReminder(reminder(1, addDays(today, REMIND_AHEAD_DAYS)));
    await store.putReminder(reminder(2, addDays(today, -10)));
    await store.putReminder(reminder(3, addDays(today, REMIND_AHEAD_DAYS + 1)));
    await store.putReminder(reminder(4, addDays(today, -REMIND_KEEP_DAYS - 1)));

    const cal = await ownerCalendar(deps);
    expect(cal.dueAgain.map((r) => r.name)).toEqual([
      "Customer 2",
      "Customer 1",
    ]);
    expect(cal.dueAgain[0].bookUrl).toMatch(/\/book\?offer=window-cleaning$/);
    expect(cal.dueLater).toBe(1);
    expect(await store.listReminders()).toHaveLength(3);

    expect(await ownerReminderDone(deps, cal.dueAgain[0].id)).toEqual({
      ok: true,
    });
    expect(await ownerReminderDone(deps, "not-an-id")).toEqual({ ok: false });
    expect((await ownerCalendar(deps)).dueAgain).toHaveLength(1);
  });

  it("text names the job, links to booking and is easy to say no to", () => {
    const t = dueAgainText({
      name: "Sam Lee",
      job: "Window cleaning",
      link: "https://example.com/book?offer=window-cleaning",
    });
    expect(t).toMatch(/^Hi Sam, /);
    expect(t).toContain("your window cleaning is due again");
    expect(t).toContain("https://example.com/book?offer=window-cleaning ");
    expect(t).toContain("I won't text again.");
  });
});
