import { afterEach, describe, expect, it, vi } from "vitest";
import { business, type Booking } from "@config/business";
import {
  addDays,
  buildIcs,
  candidateSlots,
  datesBetween,
  findSlot,
  formatWindow,
  localParts,
  openSlots,
  slotsByDay,
  timeRange,
  wholeDay,
  zonedTimeToUtc,
} from "@/lib/booking";
import { blockSchema, visitSchema } from "@/lib/bookingSchema";
import {
  MIN_PASSWORD_LENGTH,
  bookingEnvPresent,
  bookingLive,
  bookingMode,
  ownerPassword,
} from "@/lib/bookingStatus";
import {
  SESSION_COOKIE,
  linkSecret,
  newSession,
  passwordMatches,
  readCookie,
  sessionCookie,
  sessionKey,
  validSession,
} from "@/lib/adminAuth";
import { clientIp, ipKey, sameOrigin } from "@/lib/bookingApi";
import { StoreError, memoryStore, redisStore, storeConfig } from "@/lib/store";
import {
  addTimeOff,
  bookVisit,
  cancelByToken,
  listOpenSlots,
  ownerCalendar,
  ownerCancel,
  readVisitToken,
  removeTimeOff,
  viewVisit,
  visitToken,
  type Deps,
  type Notice,
} from "@/lib/visits";

const TZ = "America/Los_Angeles";
const H = 3_600_000;
const MIN = 60_000;

const rules: Booking = {
  enabled: true,
  timeZone: TZ,
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  startTimes: ["08:00", "10:00", "14:00"],
  arrivalWindowMinutes: 120,
  visitMinutes: 30,
  bufferMinutes: 60,
  minNoticeHours: 24,
  maxDaysAhead: 7,
  keepDays: 30,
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

  it("lists the dates in a range, end included", () => {
    expect(datesBetween("2026-12-30", "2027-01-02")).toEqual([
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ]);
    expect(datesBetween("2026-12-05", "2026-12-04")).toEqual([]);
  });
});

describe("open times", () => {
  it("keeps notice and workdays, and holds the visit plus travel time", () => {
    const slots = candidateSlots(rules, NOW);
    expect(slots.length).toBeGreaterThan(0);
    for (const s of slots) {
      expect(s.start).toBeGreaterThanOrEqual(NOW + 24 * H);
      const { weekday, time } = localParts(s.start, TZ);
      expect(rules.days).toContain(weekday);
      expect(rules.startTimes).toContain(time);
      expect(s.arrivalEnd - s.start).toBe(120 * MIN);
      expect(s.blockEnd - s.start).toBe(90 * MIN);
    }
    const ids = slots.map((s) => s.id);
    // Tuesday 8 am is under 24 hours away; Tuesday 10 am is exactly 24.
    expect(ids).not.toContain("2026-12-08T08:00");
    expect(ids).toContain("2026-12-08T10:00");
    // No weekend days, and nothing past a week out.
    expect(ids.some((id) => id.startsWith("2026-12-12"))).toBe(false);
    expect(ids.some((id) => id.startsWith("2026-12-15"))).toBe(false);
  });

  it("drops windows that touch a busy time, including travel time", () => {
    const slots = candidateSlots(rules, NOW).filter(
      (s) => s.date === "2026-12-09",
    );
    const busy = [
      {
        start: zonedTimeToUtc("2026-12-09", "09:00", TZ),
        end: zonedTimeToUtc("2026-12-09", "10:15", TZ),
      },
    ];
    const open = openSlots(slots, busy).map((s) => s.id);
    // 8 am holds until 9:30, 10 am starts inside the busy time.
    expect(open).not.toContain("2026-12-09T08:00");
    expect(open).not.toContain("2026-12-09T10:00");
    expect(open).toContain("2026-12-09T14:00");
    // Back to back is fine.
    const touching = [
      {
        start: zonedTimeToUtc("2026-12-09", "09:30", TZ),
        end: zonedTimeToUtc("2026-12-09", "10:00", TZ),
      },
    ];
    expect(openSlots(slots, touching).map((s) => s.id)).toEqual(
      slots.map((s) => s.id),
    );
  });

  it("only accepts slot ids that fit the rules right now", () => {
    expect(findSlot(rules, NOW, "2026-12-09T08:00")).not.toBeNull();
    expect(findSlot(rules, NOW, "2026-12-09T09:00")).toBeNull();
    expect(findSlot(rules, NOW, "2026-12-12T08:00")).toBeNull();
    expect(findSlot(rules, NOW, "2026-12-08T08:00")).toBeNull();
    expect(findSlot(rules, NOW, "garbage")).toBeNull();
  });

  it("labels windows the way people say them", () => {
    const at = (time: string) =>
      candidateSlots({ ...rules, startTimes: [time] }, NOW)[0];
    expect(formatWindow(at("08:00"), TZ)).toBe("8 to 10 am");
    expect(formatWindow(at("11:00"), TZ)).toBe("11 am to 1 pm");
    expect(formatWindow(at("12:00"), TZ)).toBe("12 to 2 pm");
    expect(formatWindow(at("08:30"), TZ)).toBe("8:30 to 10:30 am");
    expect(formatWindow(at("05:00"), TZ)).toBe("5 to 7 am");
    expect(formatWindow(at("21:00"), TZ)).toBe("9 to 11 pm");
    expect(formatWindow(at("22:00"), TZ)).toBe("10 pm to midnight");
  });

  it("blocks time up to midnight", () => {
    const r = timeRange("2026-12-09", "20:00", "24:00", TZ);
    expect(r.end).toBe(wholeDay("2026-12-09", TZ).end);
    expect(r.end - r.start).toBe(4 * 60 * 60 * 1000);
  });

  it("groups by day in order", () => {
    const days = slotsByDay(candidateSlots(rules, NOW));
    expect(days.map((d) => d.date)).toEqual(
      [...days.map((d) => d.date)].sort(),
    );
  });

  it("follows the business settings", () => {
    const b = business.booking!;
    expect(b.visitMinutes + b.bufferMinutes).toBeLessThanOrEqual(24 * 60);
    expect(b.minNoticeHours).toBeGreaterThanOrEqual(0);
    expect(candidateSlots(b, NOW).length).toBeGreaterThan(0);
  });
});

describe("calendar files", () => {
  const base = {
    uid: "v_0123456789abcdef0123@gutter-guys",
    start: zonedTimeToUtc("2026-12-09", "08:00", TZ),
    end: zonedTimeToUtc("2026-12-09", "10:00", TZ),
    summary: "Quote visit",
    location: "1 Main St, Newark, CA 94560",
    description: "A long note; ".repeat(20),
    now: NOW,
  };

  it("adds a visit with escaped text and folded lines", () => {
    const ics = buildIcs(base);
    const lines = ics.split("\r\n");
    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(ics).toContain("METHOD:PUBLISH");
    expect(ics).toContain("STATUS:CONFIRMED");
    expect(ics).toContain("DTSTART:20261209T160000Z");
    expect(ics).toContain("DTEND:20261209T180000Z");
    expect(ics).toContain("LOCATION:1 Main St\\, Newark\\, CA 94560");
    for (const line of lines)
      expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
  });

  it("cancels the same visit", () => {
    const ics = buildIcs({ ...base, method: "CANCEL" });
    expect(ics).toContain("METHOD:CANCEL");
    expect(ics).toContain("STATUS:CANCELLED");
    expect(ics).toContain("SEQUENCE:1");
    expect(ics).toContain(`UID:${base.uid}`);
  });
});

describe("quote visit form rules", () => {
  const good = {
    services: ["gutter-cleaning", "not-a-thing", "gutter-cleaning"],
    slot: "2026-12-09T08:00",
    name: "Pat Example",
    phone: "(510) 555-0100",
    email: " pat@example.com ",
    street: "1 Main St",
    city: "Newark",
    zip: "94560",
    notes: "",
    consent: "yes",
    company: "",
  };

  it("accepts a full booking, drops unknown services and trims the email", () => {
    const r = visitSchema.safeParse(good);
    expect(r.success).toBe(true);
    expect(r.data?.services).toEqual(["gutter-cleaning"]);
    expect(r.data?.email).toBe("pat@example.com");
  });

  it("lets the email be left out", () => {
    expect(visitSchema.safeParse({ ...good, email: "" }).success).toBe(true);
  });

  it("needs a service, a time, consent, a phone, an address and a ZIP code", () => {
    for (const bad of [
      { services: [] },
      { services: ["not-a-thing"] },
      { slot: "" },
      { consent: "" },
      { phone: "555-0100" },
      { email: "nope" },
      { street: "" },
      { city: "" },
      { zip: "9456" },
      { notes: "x".repeat(501) },
    ]) {
      expect(
        visitSchema.safeParse({ ...good, ...bad }).success,
        JSON.stringify(bad),
      ).toBe(false);
    }
  });

  it("checks time off from the owner page", () => {
    expect(
      blockSchema.safeParse({ from: "2026-12-09", allDay: true }).success,
    ).toBe(true);
    expect(
      blockSchema.safeParse({
        from: "2026-12-09",
        to: "2026-12-08",
        allDay: true,
      }).success,
    ).toBe(false);
    expect(
      blockSchema.safeParse({
        from: "2026-12-09",
        allDay: false,
        start: "12:00",
        end: "09:00",
      }).success,
    ).toBe(false);
    expect(
      blockSchema.safeParse({
        from: "2026-12-09",
        allDay: false,
        start: "09:00",
        end: "12:00",
        note: "Dentist",
      }).success,
    ).toBe(true);
    expect(
      blockSchema.safeParse({
        from: "2026-12-09",
        allDay: false,
        start: "21:00",
        end: "24:00",
      }).success,
    ).toBe(true);
    expect(
      blockSchema.safeParse({
        from: "2026-12-09",
        allDay: false,
        start: "24:00",
        end: "24:00",
      }).success,
    ).toBe(false);
  });
});

describe("booking status", () => {
  const env = {
    KV_REST_API_URL: "https://example.upstash.io",
    KV_REST_API_TOKEN: "token",
    ADMIN_PASSWORD: "a".repeat(MIN_PASSWORD_LENGTH),
    RESEND_API_KEY: "re_x",
    QUOTE_TO_EMAIL: "owner@example.com",
    QUOTE_FROM_EMAIL: "site@example.com",
  };

  it("needs a long enough owner password", () => {
    expect(ownerPassword({ ADMIN_PASSWORD: "short" })).toBeNull();
    expect(ownerPassword(env)).toBe(env.ADMIN_PASSWORD);
  });

  it("reads the database settings from either set of names, https only", () => {
    expect(storeConfig(env)).toEqual({
      url: "https://example.upstash.io",
      token: "token",
    });
    expect(
      storeConfig({
        UPSTASH_REDIS_REST_URL: "https://other.upstash.io/",
        UPSTASH_REDIS_REST_TOKEN: "t",
      }),
    ).toEqual({ url: "https://other.upstash.io", token: "t" });
    expect(
      storeConfig({ KV_REST_API_URL: "http://x", KV_REST_API_TOKEN: "t" }),
    ).toBeNull();
    expect(storeConfig({})).toBeNull();
  });

  it("goes live only with the database, the owner password and email", () => {
    expect(bookingEnvPresent(env)).toBe(true);
    expect(bookingEnvPresent({ ...env, ADMIN_PASSWORD: "" })).toBe(false);
    expect(bookingLive(env)).toBe(Boolean(business.booking?.enabled));
    expect(bookingLive({ ...env, RESEND_API_KEY: "" })).toBe(false);
    expect(bookingLive({})).toBe(false);
    expect(bookingMode({}, false)).toBe("off");
    if (business.booking?.enabled) {
      expect(bookingMode(env, false)).toBe("live");
      expect(bookingMode({}, true)).toBe("demo");
    }
  });
});

describe("owner sign-in", () => {
  const key = sessionKey("correct horse battery", "db-token");

  it("compares passwords exactly", () => {
    expect(
      passwordMatches("correct horse battery", "correct horse battery"),
    ).toBe(true);
    expect(
      passwordMatches("correct horse batter", "correct horse battery"),
    ).toBe(false);
    expect(passwordMatches("", "correct horse battery")).toBe(false);
  });

  it("signs sessions that expire and cannot be forged", () => {
    const s = newSession(key, NOW);
    expect(validSession(key, s, NOW + H)).toBe(true);
    expect(validSession(key, s, NOW + 31 * 24 * H)).toBe(false);
    expect(
      validSession(sessionKey("another password", "db-token"), s, NOW),
    ).toBe(false);
    expect(
      validSession(
        key,
        `${Number(s.split(".")[0]) + 1}.${s.split(".")[1]}`,
        NOW,
      ),
    ).toBe(false);
    expect(validSession(key, undefined, NOW)).toBe(false);
    expect(validSession(key, "nonsense", NOW)).toBe(false);
  });

  it("reads and sets a cookie only the owner API gets", () => {
    expect(
      readCookie(`a=1; ${SESSION_COOKIE}=abc.def; b=2`, SESSION_COOKIE),
    ).toBe("abc.def");
    expect(readCookie(null, SESSION_COOKIE)).toBeUndefined();
    const c = sessionCookie("v", true);
    expect(c).toContain("Path=/api/admin");
    expect(c).toContain("HttpOnly");
    expect(c).toContain("SameSite=Strict");
    expect(c).toContain("Secure");
    expect(sessionCookie("", false)).toContain("Max-Age=0");
    expect(sessionCookie("", false)).not.toContain("Secure");
  });

  it("uses BOOKING_LINK_SECRET when it is long enough", () => {
    expect(linkSecret({ BOOKING_LINK_SECRET: "x".repeat(20) }, "t")).toBe(
      "x".repeat(20),
    );
    expect(linkSecret({ BOOKING_LINK_SECRET: "short" }, "t")).toMatch(
      /^[0-9a-f]{64}$/,
    );
    expect(linkSecret({}, "t")).not.toBe(linkSecret({}, "u"));
  });
});

describe("request helpers", () => {
  it("hashes IP addresses one way", () => {
    const k = ipKey("secret", "203.0.113.9");
    expect(k).toMatch(/^[0-9a-f]{16}$/);
    expect(k).not.toContain("203");
    expect(ipKey("secret", "203.0.113.9")).toBe(k);
    expect(ipKey("other", "203.0.113.9")).not.toBe(k);
  });

  it("finds the client IP and checks the origin", () => {
    const req = (headers: Record<string, string>) =>
      new Request("https://site.test/api/admin", { method: "POST", headers });
    expect(clientIp(req({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" }))).toBe(
      "203.0.113.9",
    );
    expect(clientIp(req({}))).toBe("unknown");
    expect(sameOrigin(req({ origin: "https://site.test" }))).toBe(true);
    expect(sameOrigin(req({ origin: "https://evil.test" }))).toBe(false);
    expect(sameOrigin(req({}))).toBe(true);
  });
});

describe("cancel links", () => {
  it("round-trip, and refuse another secret or a swapped id", () => {
    const id = "v_0123456789abcdef0123";
    const token = visitToken("secret-one", id);
    expect(readVisitToken("secret-one", token)).toBe(id);
    expect(readVisitToken("secret-two", token)).toBeNull();
    expect(
      readVisitToken(
        "secret-one",
        `v_ffffffffffffffffffff.${token.split(".")[1]}`,
      ),
    ).toBeNull();
    expect(readVisitToken("secret-one", "nonsense")).toBeNull();
  });
});

describe("database over REST", () => {
  afterEach(() => vi.unstubAllGlobals());
  const cfg = { url: "https://db.test", token: "tok" };

  it("sends string arguments with the token, and reads days back", async () => {
    const calls: { url: string; body: unknown; auth: string | null }[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init: RequestInit) => {
        calls.push({
          url,
          body: JSON.parse(String(init.body)),
          auth: new Headers(init.headers).get("authorization"),
        });
        if (url.endsWith("/pipeline")) {
          const cmds = JSON.parse(String(init.body)) as string[][];
          return Response.json(
            cmds.map((c) =>
              c[0] === "HGETALL"
                ? {
                    result: [
                      "v_1",
                      JSON.stringify({ kind: "visit", start: 1, end: 2 }),
                      "junk",
                      "{not json",
                    ],
                  }
                : { result: 1 },
            ),
          );
        }
        return Response.json({ result: "OK" });
      }),
    );
    const store = redisStore(cfg);
    await store.putEntry(
      "2026-12-09",
      "v_1",
      { kind: "visit", start: 1, end: 2 },
      NOW,
    );
    expect(calls[0].url).toBe("https://db.test/pipeline");
    expect(calls[0].auth).toBe("Bearer tok");
    const sent = calls[0].body as unknown[][];
    expect(sent.flat().every((a) => typeof a === "string")).toBe(true);
    expect(sent.map((c) => c[0])).toEqual([
      "HSET",
      "EXPIREAT",
      "ZADD",
      "ZREMRANGEBYSCORE",
    ]);
    expect(await store.days(["2026-12-09"])).toEqual({
      "2026-12-09": { v_1: { kind: "visit", start: 1, end: 2 } },
    });
    const release = await store.lock("day:2026-12-09", 8000);
    expect(release).not.toBeNull();
    const lockCmd = calls.at(-1)!.body as string[];
    expect(lockCmd.slice(0, 2)).toEqual(["SET", "gg:lock:day:2026-12-09"]);
    expect(lockCmd).toContain("NX");
  });

  it("fails without echoing what the database said", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("secret stuff", { status: 401 })),
    );
    const err = await redisStore(cfg)
      .getVisit("v_1")
      .catch((e) => e);
    expect(err).toBeInstanceOf(StoreError);
    expect(err.message).toBe("Database responded 401");
  });
});

describe("quote visits against an in-memory database", () => {
  const live = business.booking!;
  const today = localParts(NOW, live.timeZone).date;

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

  const data = (slot: string, extra: Partial<Record<string, unknown>> = {}) =>
    visitSchema.parse({
      services: ["gutter-cleaning"],
      slot,
      name: "Pat Example",
      phone: "(510) 555-0100",
      email: "pat@example.com",
      street: "1 Main St",
      city: "Newark",
      zip: "94560",
      notes: "Gate code 1234",
      consent: "yes",
      company: "",
      ...extra,
    });

  const first = candidateSlots(live, NOW)[0];
  const sameDay = candidateSlots(live, NOW).filter(
    (s) => s.date === first.date,
  );

  it("books an open time, emails the owner and the customer, and hides the time", async () => {
    const { deps, sent, store } = setup();
    const before = await listOpenSlots(deps);
    expect(before.map((s) => s.id)).toEqual(
      candidateSlots(live, NOW).map((s) => s.id),
    );

    const r = await bookVisit(deps, data(first.id));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(readVisitToken("test-secret", r.token)).toBe(
      "v_00000000000000000001",
    );
    expect(r.services).toEqual(["Gutter Cleaning"]);
    expect(r.emailed).toBe(true);

    const [owner, customer] = sent;
    expect(owner.to).toBe("owner");
    expect(owner.text).toContain("Pat Example");
    expect(owner.text).toContain("Gate code 1234");
    expect(owner.text).toContain("/admin");
    expect(owner.ics?.content).toContain("METHOD:PUBLISH");
    expect(owner.replyTo).toBe("pat@example.com");
    expect(customer.to).toBe("pat@example.com");
    expect(customer.text).toContain(`/quote/manage#${r.token}`);

    // The visit holds its own window and the travel time after it.
    const after = (await listOpenSlots(deps)).map((s) => s.id);
    const heldUntil =
      first.start + (live.visitMinutes + live.bufferMinutes) * MIN;
    for (const s of sameDay) {
      expect(after.includes(s.id)).toBe(s.start >= heldUntil);
    }
    expect(store.dump().visits.size).toBe(1);
  });

  it("never books the same time twice, even at the same moment", async () => {
    const { deps } = setup();
    const results = await Promise.all([
      bookVisit(deps, data(first.id)),
      bookVisit(deps, data(first.id, { name: "Sam Other" })),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.find((r) => !r.ok)).toEqual({
      ok: false,
      error: "slot_taken",
    });
    const overlapping = sameDay.find(
      (s) => s.start > first.start && s.start < first.blockEnd,
    );
    if (overlapping)
      expect(await bookVisit(deps, data(overlapping.id))).toEqual({
        ok: false,
        error: "slot_taken",
      });
  });

  it("refuses times outside the rules", async () => {
    const { deps } = setup();
    expect(await bookVisit(deps, data(`${today}T03:00`))).toEqual({
      ok: false,
      error: "slot_gone",
    });
  });

  it("skips the customer email when none was given", async () => {
    const { deps, sent } = setup();
    const r = await bookVisit(deps, data(first.id, { email: "" }));
    expect(r.ok && r.emailed).toBe(false);
    expect(sent.map((m) => m.to)).toEqual(["owner"]);
    expect(sent[0].replyTo).toBeUndefined();
  });

  it("shows the cancel page no personal details, and cancels before the window", async () => {
    const { deps, sent } = setup();
    const r = await bookVisit(deps, data(first.id));
    if (!r.ok) throw new Error("not booked");
    const view = await viewVisit(deps, r.token);
    expect(view).toMatchObject({
      ok: true,
      status: "booked",
      services: ["Gutter Cleaning"],
    });
    const shown = JSON.stringify(view);
    for (const secret of ["Pat", "555", "Main St", "94560", "Gate"])
      expect(shown).not.toContain(secret);

    expect(await cancelByToken(deps, r.token)).toEqual({
      ok: true,
      planStopped: false,
    });
    const note = sent.at(-1)!;
    expect(note.to).toBe("owner");
    expect(note.ics?.content).toContain("METHOD:CANCEL");
    expect((await listOpenSlots(deps)).map((s) => s.id)).toContain(first.id);
    expect(await cancelByToken(deps, r.token)).toEqual({
      ok: false,
      error: "not_found",
    });
    expect(await viewVisit(deps, "v_00000000000000000001.bad")).toEqual({
      ok: false,
      error: "bad_token",
    });
  });

  it("does not cancel online once the arrival window has started", async () => {
    const { deps, store } = setup();
    const r = await bookVisit(deps, data(first.id));
    if (!r.ok) throw new Error("not booked");
    const later = { ...deps, now: () => first.start + MIN };
    expect(await cancelByToken(later, r.token)).toEqual({
      ok: false,
      error: "too_late",
    });
    expect(await viewVisit(later, r.token)).toMatchObject({ status: "past" });
    expect(store.dump().visits.size).toBe(1);
  });

  it("gives up with busy when the day stays locked", async () => {
    const { deps } = setup();
    await deps.store.lock(`day:${first.date}`, 8000);
    expect(await bookVisit(deps, data(first.id))).toEqual({
      ok: false,
      error: "busy",
    });
  });

  it("lists visits with details for the owner, who can cancel and email the customer", async () => {
    const { deps, sent } = setup();
    const r = await bookVisit(deps, data(first.id));
    if (!r.ok) throw new Error("not booked");
    const { days } = await ownerCalendar(deps);
    expect(days).toHaveLength(1);
    const v = days[0].items[0];
    expect(v).toMatchObject({
      kind: "visit",
      name: "Pat Example",
      phone: "(510) 555-0100",
      address: "1 Main St, Newark, CA 94560",
      services: ["Gutter Cleaning"],
    });
    expect(await ownerCancel(deps, "v_99999999999999999999")).toEqual({
      ok: false,
      error: "not_found",
    });
    expect(await ownerCancel(deps, v.id)).toEqual({ ok: true, emailed: true });
    expect(sent.at(-1)!.to).toBe("pat@example.com");
    expect(sent.at(-1)!.text).toContain("/quote");
    expect((await ownerCalendar(deps)).days).toEqual([]);
  });

  it("blocks time off, reports visits it overlaps, and frees it again", async () => {
    const { deps } = setup();
    const r = await bookVisit(deps, data(first.id));
    if (!r.ok) throw new Error("not booked");

    // A whole day off covers every window that day.
    const off = await addTimeOff(deps, {
      from: first.date,
      allDay: true,
      note: "Day off",
    });
    expect(off).toEqual({ ok: true, days: 1, overlapsVisits: 1 });
    expect(
      (await listOpenSlots(deps)).filter((s) => s.date === first.date),
    ).toEqual([]);

    // Part of the next day: only windows that touch it close.
    const next = addDays(first.date, 1);
    const t = [...(business.booking?.startTimes ?? [])].sort();
    const part = await addTimeOff(deps, {
      from: next,
      allDay: false,
      start: t[0],
      end: t[3],
      note: "",
    });
    expect(part).toEqual({ ok: true, days: 1, overlapsVisits: 0 });
    const nextOpen = (await listOpenSlots(deps))
      .filter((s) => s.date === next)
      .map((s) => s.id.slice(11));
    expect(nextOpen).not.toContain(t[1]);
    expect(nextOpen).not.toContain(t[2]);
    expect(nextOpen).toContain(t[3]);

    const calendar = (await ownerCalendar(deps)).days;
    const block = calendar[0].items.find((i) => i.kind === "block")!;
    expect(block).toMatchObject({ when: "All day", note: "Day off" });
    expect(calendar[1].items[0]).toMatchObject({
      kind: "block",
      when: formatWindow(
        {
          start: zonedTimeToUtc(next, t[0], TZ),
          arrivalEnd: zonedTimeToUtc(next, t[3], TZ),
        },
        TZ,
      ),
    });

    // The visit stays booked while the day off is removed.
    expect(
      await removeTimeOff(deps, first.date, r.token.split(".")[0]),
    ).toEqual({ ok: false });
    expect(await removeTimeOff(deps, first.date, block.id)).toEqual({
      ok: true,
    });
    const open = (await listOpenSlots(deps)).map((s) => s.id);
    expect(open).not.toContain(first.id);
    expect(open.some((id) => id.startsWith(first.date))).toBe(true);
  });

  it("limits one block to 120 days", async () => {
    const { deps } = setup();
    expect(
      await addTimeOff(deps, {
        from: today,
        to: addDays(today, 120),
        allDay: true,
        note: "",
      }),
    ).toEqual({ ok: false, error: "too_long" });
  });
});
