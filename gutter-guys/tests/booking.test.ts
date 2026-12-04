import { describe, expect, it, vi } from "vitest";
import { createVerify, generateKeyPairSync } from "node:crypto";
import { business, type Booking } from "@config/business";
import {
  bookingPrice,
  buildIcs,
  candidateSlots,
  findSlot,
  formatWindow,
  jobMinutes,
  localParts,
  openSlots,
  slotsByDay,
  zonedTimeToUtc,
} from "@/lib/booking";
import { bookingSchema, homeSchema } from "@/lib/bookingSchema";
import {
  cancelBooking,
  createBooking,
  listOpenSlots,
  viewBooking,
  type Deps,
} from "@/lib/bookingServer";
import {
  bookingLive,
  bookingMode,
  calendarEnvPresent,
} from "@/lib/bookingStatus";
import {
  bookingToken,
  calendarConfig,
  newEventId,
  readBookingToken,
  serviceAccountJwt,
  type BookingEvent,
} from "@/lib/googleCalendar";

const TZ = "America/Los_Angeles";
const H = 3_600_000;

const rules: Booking = {
  enabled: true,
  services: ["gutter-cleaning"],
  timeZone: TZ,
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  startTimes: ["08:00", "10:00", "14:00"],
  arrivalWindowMinutes: 120,
  jobMinutes: { base: 60, per1000SqFt: 30, perExtraStory: 30 },
  bufferMinutes: 30,
  latestFinish: "17:00",
  minNoticeHours: 24,
  maxDaysAhead: 7,
};

// Monday, December 7, 2026, 10:00 am in California.
const NOW = Date.parse("2026-12-07T18:00:00Z");

describe("time zones", () => {
  it("turns local wall time into the right instant, across daylight saving", () => {
    expect(
      new Date(zonedTimeToUtc("2026-12-10", "08:00", TZ)).toISOString(),
    ).toBe("2026-12-10T16:00:00.000Z");
    expect(
      new Date(zonedTimeToUtc("2026-07-10", "08:00", TZ)).toISOString(),
    ).toBe("2026-07-10T15:00:00.000Z");
    // Clocks spring forward at 2 am on March 8, 2026.
    expect(
      new Date(zonedTimeToUtc("2026-03-08", "08:00", TZ)).toISOString(),
    ).toBe("2026-03-08T15:00:00.000Z");
    expect(
      new Date(zonedTimeToUtc("2026-11-01", "08:00", TZ)).toISOString(),
    ).toBe("2026-11-01T16:00:00.000Z");
  });

  it("reads back the local date, time and weekday", () => {
    expect(localParts(NOW, TZ)).toEqual({
      date: "2026-12-07",
      time: "10:00",
      weekday: "Monday",
    });
  });
});

describe("open times", () => {
  it("rounds job length up to the half hour", () => {
    expect(jobMinutes(rules, 1800, 1)).toBe(120); // 60 + 54
    expect(jobMinutes(rules, 1800, 2)).toBe(150); // + 30
    expect(jobMinutes(rules, 400, 1)).toBe(90); // 60 + 12
  });

  it("keeps notice, workdays and the latest finish", () => {
    const slots = candidateSlots(rules, NOW, 120);
    expect(slots.length).toBeGreaterThan(0);
    for (const s of slots) {
      expect(s.start).toBeGreaterThanOrEqual(NOW + 24 * H);
      const { weekday, time } = localParts(s.start, TZ);
      expect(rules.days).toContain(weekday);
      expect(rules.startTimes).toContain(time);
      expect(s.start + 120 * 60_000).toBeLessThanOrEqual(
        zonedTimeToUtc(s.date, "17:00", TZ),
      );
      expect(s.blockEnd - s.start).toBe(150 * 60_000);
    }
    // Tuesday 8 am is under 24 hours away; 14:00 + 3.5 h passes 17:00.
    const ids = slots.map((s) => s.id);
    expect(ids).not.toContain("2026-12-08T08:00");
    expect(ids).toContain("2026-12-08T10:00");
    expect(candidateSlots(rules, NOW, 210).map((s) => s.id)).not.toContain(
      "2026-12-09T14:00",
    );
    // No weekend days.
    expect(ids.some((id) => id.startsWith("2026-12-12"))).toBe(false);
  });

  it("drops windows that touch a busy time, including travel time", () => {
    const slots = candidateSlots(rules, NOW, 120).filter(
      (s) => s.date === "2026-12-09",
    );
    const busy = [
      // Jacob's own appointment 10:15 to 11:00 blocks the 8 am window's travel time.
      {
        start: zonedTimeToUtc("2026-12-09", "10:15", TZ),
        end: zonedTimeToUtc("2026-12-09", "11:00", TZ),
      },
    ];
    const open = openSlots(slots, busy).map((s) => s.id);
    expect(open).not.toContain("2026-12-09T08:00");
    expect(open).not.toContain("2026-12-09T10:00");
    expect(open).toContain("2026-12-09T14:00");
  });

  it("only accepts slot ids that fit the rules right now", () => {
    expect(findSlot(rules, NOW, 120, "2026-12-09T08:00")).not.toBeNull();
    expect(findSlot(rules, NOW, 120, "2026-12-09T09:00")).toBeNull();
    expect(findSlot(rules, NOW, 120, "2026-12-12T08:00")).toBeNull();
    expect(findSlot(rules, NOW, 120, "garbage")).toBeNull();
  });

  it("labels windows the way people say them", () => {
    const at = (time: string) =>
      candidateSlots(
        { ...rules, startTimes: [time], latestFinish: "20:00" },
        NOW,
        60,
      )[0];
    expect(formatWindow(at("08:00"), TZ)).toBe("8 to 10 am");
    expect(formatWindow(at("11:00"), TZ)).toBe("11 am to 1 pm");
    expect(formatWindow(at("12:00"), TZ)).toBe("12 to 2 pm");
    expect(formatWindow(at("08:30"), TZ)).toBe("8:30 to 10:30 am");
  });

  it("groups by day in order", () => {
    const days = slotsByDay(candidateSlots(rules, NOW, 120));
    expect(days.map((d) => d.date)).toEqual(
      [...days.map((d) => d.date)].sort(),
    );
  });
});

describe("booking price", () => {
  it("is one exact number from the square feet", () => {
    const p = bookingPrice(business.pricing, {
      stories: 1,
      sqft: 1800,
      addOns: {},
    });
    const rate = business.pricing.perSqFt[1];
    expect(p?.total).toBe(
      Math.max(business.pricing.minimumJob, Math.round(1800 * rate)),
    );
  });

  it("never drops below the minimum job", () => {
    expect(
      bookingPrice(business.pricing, { stories: 1, sqft: 400, addOns: {} })
        ?.total,
    ).toBe(business.pricing.minimumJob);
  });
});

describe("booking form rules", () => {
  const good = {
    stories: 1,
    sqft: 1800,
    addOns: { "downspout-flushing": 4, "not-a-thing": 3 },
    slot: "2026-12-09T08:00",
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

  it("accepts a full booking and drops unknown extras", () => {
    const r = bookingSchema.safeParse(good);
    expect(r.success).toBe(true);
    expect(r.data?.addOns).toEqual({ "downspout-flushing": 4 });
  });

  it("needs consent, a phone, an email and a ZIP code", () => {
    for (const bad of [
      { consent: "" },
      { phone: "" },
      { email: "nope" },
      { zip: "9456" },
      { sqft: 50 },
    ]) {
      expect(
        bookingSchema.safeParse({ ...good, ...bad }).success,
        JSON.stringify(bad),
      ).toBe(false);
    }
  });

  it("checks the home on its own for the open-times lookup", () => {
    expect(
      homeSchema.safeParse({ stories: 2, sqft: 1800, addOns: {} }).success,
    ).toBe(true);
    expect(
      homeSchema.safeParse({ stories: 4, sqft: 1800, addOns: {} }).success,
    ).toBe(false);
  });
});

describe("calendar connection", () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();

  it("reads settings and fixes the escaped key from Vercel", () => {
    const c = calendarConfig({
      GOOGLE_CALENDAR_ID: "owner@example.com",
      GOOGLE_SERVICE_ACCOUNT_EMAIL: "bot@project.iam.gserviceaccount.com",
      GOOGLE_PRIVATE_KEY: `"${pem.replace(/\n/g, "\\n")}"`,
    });
    expect(c?.privateKey).toBe(pem);
    expect(c?.linkSecret).toMatch(/^[0-9a-f]{64}$/);
    expect(calendarConfig({})).toBeNull();
    expect(calendarEnvPresent({ GOOGLE_CALENDAR_ID: "x" })).toBe(false);
  });

  it("signs the service-account token request with RS256", () => {
    const jwt = serviceAccountJwt(
      { clientEmail: "bot@x.test", privateKey: pem },
      NOW,
    );
    const [h, c, sig] = jwt.split(".");
    const verify = createVerify("RSA-SHA256");
    verify.update(`${h}.${c}`);
    expect(verify.verify(publicKey, Buffer.from(sig, "base64url"))).toBe(true);
    const claims = JSON.parse(Buffer.from(c, "base64url").toString());
    expect(claims.iss).toBe("bot@x.test");
    expect(claims.exp - claims.iat).toBe(3600);
    expect(claims.scope).toContain("calendar.events");
  });

  it("makes valid event ids and tamper-proof cancel links", () => {
    const id = newEventId();
    expect(id).toMatch(/^gg[0-9a-v]{26}$/);
    const c = { linkSecret: "secret-one" };
    const token = bookingToken(c, id);
    expect(readBookingToken(c, token)).toBe(id);
    expect(readBookingToken({ linkSecret: "secret-two" }, token)).toBeNull();
    const other = newEventId();
    expect(readBookingToken(c, `${other}.${token.split(".")[1]}`)).toBeNull();
    expect(readBookingToken(c, "nonsense")).toBeNull();
  });
});

describe("booking status", () => {
  it("stays off in production until prices are published and the calendar is connected", () => {
    const env = {
      GOOGLE_CALENDAR_ID: "a",
      GOOGLE_SERVICE_ACCOUNT_EMAIL: "b",
      GOOGLE_PRIVATE_KEY: "c",
    };
    expect(bookingLive(env)).toBe(
      business.pricing.published && Boolean(business.booking?.enabled),
    );
    expect(bookingLive({})).toBe(false);
    if (!business.pricing.published) {
      expect(bookingMode({}, false)).toBe("off");
      expect(bookingMode(env, false)).toBe("off");
    }
    if (business.booking?.enabled) expect(bookingMode({}, true)).toBe("demo");
  });
});

describe("booking flow against a fake calendar", () => {
  const live = business.booking!;
  const first = candidateSlots(live, NOW, jobMinutes(live, 1800, 1))[0];
  const cal = {
    calendarId: "owner@example.com",
    clientEmail: "bot@x",
    privateKey: "k",
    linkSecret: "s",
  };
  const data = bookingSchema.parse({
    stories: 1,
    sqft: 1800,
    addOns: {},
    name: "Pat Example",
    phone: "5105550100",
    email: "pat@example.com",
    street: "1 Main St",
    city: "Newark",
    zip: "94560",
    notes: "Gate code 1234",
    consent: "yes",
    company: "",
    slot: first.id,
  });

  function fakeDeps(over: Partial<Deps> = {}) {
    const events = new Map<string, BookingEvent & { summary?: string }>();
    const sent: { to: string; subject: string; text: string }[] = [];
    const deps: Deps = {
      cal,
      now: () => NOW,
      newEventId: () => "gg0123456789abcdefghijklmnop",
      busyTimes: vi.fn(async () => []),
      insertEvent: vi.fn(async (_c, e) => {
        const ev = {
          id: e.id,
          summary: e.summary,
          created: "2026-12-07T18:00:01.000Z",
          start: { dateTime: new Date(e.start).toISOString() },
          end: { dateTime: new Date(e.end).toISOString() },
          extendedProperties: { private: e.properties },
        };
        events.set(e.id, ev);
        return ev;
      }),
      bookingsBetween: vi.fn(async () => [...events.values()]),
      getEvent: vi.fn(async (_c, id) => events.get(id) ?? null),
      deleteEvent: vi.fn(async (_c, id) => {
        events.delete(id);
      }),
      notify: vi.fn(async (m) => {
        sent.push(m);
        return true;
      }),
      ...over,
    };
    return { deps, events, sent };
  }

  it("books an open window, holds the job plus travel time, and emails both sides", async () => {
    const { deps, events, sent } = fakeDeps();
    const r = await createBooking(deps, data);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const ev = [...events.values()][0];
    // The window start, plus the job and travel time.
    expect(ev.start?.dateTime).toBe(new Date(first.start).toISOString());
    expect(ev.end?.dateTime).toBe(
      new Date(
        first.start + (jobMinutes(live, 1800, 1) + live.bufferMinutes) * 60_000,
      ).toISOString(),
    );
    expect(ev.extendedProperties?.private?.ggBooking).toBe("1");
    expect(r.slot.window).toBe(formatWindow(first, live.timeZone));
    expect(r.price).toBe(bookingPrice(business.pricing, data)?.total);
    expect(sent.map((m) => m.to)).toEqual(["owner", "pat@example.com"]);
    expect(sent[1].text).toContain(`/book/manage#${r.token}`);
    expect(readBookingToken(cal, r.token)).toBe(ev.id);
  });

  it("refuses a window that is busy, without writing to the calendar", async () => {
    const { deps } = fakeDeps({
      busyTimes: vi.fn(async () => [
        {
          start: first.blockEnd - 20 * 60_000,
          end: first.blockEnd - 10 * 60_000,
        },
      ]),
    });
    expect(await createBooking(deps, data)).toEqual({
      ok: false,
      error: "slot_taken",
    });
    expect(deps.insertEvent).not.toHaveBeenCalled();
  });

  it("refuses a window that is no longer offered", async () => {
    const { deps } = fakeDeps();
    expect(
      await createBooking(deps, { ...data, slot: "2026-12-07T08:00" }),
    ).toEqual({
      ok: false,
      error: "slot_gone",
    });
  });

  it("lets the earlier of two simultaneous bookings win", async () => {
    const rival: BookingEvent = {
      id: "ggzzzzzzzzzzzzzzzzzzzzzzzz".replace(/z/g, "0"),
      created: "2026-12-07T18:00:00.500Z",
      extendedProperties: { private: { ggBooking: "1" } },
    };
    const { deps, events } = fakeDeps();
    deps.bookingsBetween = vi.fn(async () => [...events.values(), rival]);
    expect(await createBooking(deps, data)).toEqual({
      ok: false,
      error: "slot_taken",
    });
    expect(deps.deleteEvent).toHaveBeenCalledWith(
      cal,
      "gg0123456789abcdefghijklmnop",
    );
  });

  it("shows a booking without personal details, and cancels it before the window", async () => {
    const { deps, events, sent } = fakeDeps();
    const r = await createBooking(deps, data);
    if (!r.ok) throw new Error("booking failed");
    const view = await viewBooking(deps, r.token);
    expect(view).toMatchObject({
      ok: true,
      status: "booked",
      window: formatWindow(first, live.timeZone),
    });
    expect(JSON.stringify(view)).not.toMatch(/Pat|Main St|555|example\.com/);

    expect(
      await cancelBooking(deps, "gg0123456789abcdefghijklmnop.bad"),
    ).toEqual({
      ok: false,
      error: "bad_token",
    });
    expect(await cancelBooking(deps, r.token)).toEqual({ ok: true });
    expect(events.size).toBe(0);
    expect(sent.at(-1)?.subject).toMatch(/^Booking cancelled/);
    expect(await viewBooking(deps, r.token)).toEqual({
      ok: false,
      error: "not_found",
    });
  });

  it("will not cancel online once the window has started", async () => {
    const { deps } = fakeDeps();
    const r = await createBooking(deps, data);
    if (!r.ok) throw new Error("booking failed");
    deps.now = () => first.start + 5 * 60_000;
    expect(await cancelBooking(deps, r.token)).toEqual({
      ok: false,
      error: "too_late",
    });
    expect(await viewBooking(deps, r.token)).toMatchObject({
      ok: true,
      status: "past",
    });
  });

  it("lists open windows using the calendar's busy times", async () => {
    const { deps } = fakeDeps({
      busyTimes: vi.fn(async () => [
        { start: first.start, end: first.start + 24 * H },
      ]),
    });
    const slots = await listOpenSlots(deps, { sqft: 1800, stories: 1 });
    expect(slots.length).toBeGreaterThan(0);
    expect(slots.some((s) => s.date === first.date)).toBe(false);
    expect(slots[0]).toEqual({
      id: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/),
      date: expect.any(String),
      day: expect.any(String),
      window: expect.any(String),
    });
  });

  it("writes a calendar file for the customer", () => {
    const ics = buildIcs({
      uid: "x@gutter-guys",
      start: Date.parse("2026-12-09T16:00:00Z"),
      end: Date.parse("2026-12-09T18:00:00Z"),
      summary: "Gutter cleaning",
      location: "1 Main St, Newark, CA 94560",
      description: "Arrives 8 to 10 am",
      now: NOW,
    });
    expect(ics).toContain("DTSTART:20261209T160000Z");
    expect(ics).toContain("LOCATION:1 Main St\\, Newark\\, CA 94560");
    expect(ics.split("\r\n")[0]).toBe("BEGIN:VCALENDAR");
  });
});
