"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { business } from "@config/business";
import { trackEvent } from "@/lib/analytics";
import {
  bookingPrice,
  buildIcs,
  candidateSlots,
  formatDay,
  formatWindow,
  jobMinutes,
  slotsByDay,
} from "@/lib/booking";
import {
  bookableAddOns,
  bookingFieldOrder,
  bookingSchema,
  homeSchema,
  type BookingField,
} from "@/lib/bookingSchema";
import type { Stories } from "@/lib/estimate";
import { formatMoney } from "@/lib/format";

type PublicSlot = { id: string; date: string; day: string; window: string };
type Errors = Partial<Record<BookingField, string>>;
type Booked = {
  token: string;
  slot: PublicSlot;
  price: number;
  address: string;
  emailed: boolean;
  ics: { uid: string; start: number; end: number };
};

const inputClass =
  "mt-2 block min-h-12 w-full rounded-lg border-2 border-line bg-white px-3 py-2 text-base text-navy aria-invalid:border-red-700";
const cardClass = "rounded-card bg-white p-5 ring-1 ring-line sm:p-7";
const verb = business.phone.texts ? "call or text" : "call";

/**
 * Self-service booking: home size and price, then a day and arrival window
 * from the live calendar, then contact details. In `demo` mode (preview
 * builds before booking is live) times are samples and nothing is sent.
 */
export function BookingForm({ demo = false }: { demo?: boolean }) {
  const uid = useId();
  const fieldId = (name: string) => `${uid}-${name}`;
  const b = business.booking;

  const [stories, setStories] = useState<Stories>(1);
  const [sqft, setSqft] = useState("");
  const [addOns, setAddOns] = useState<Record<string, number>>({});
  const [slots, setSlots] = useState<{
    status: "idle" | "loading" | "ready" | "error";
    list: PublicSlot[];
    minutes?: number;
    message?: string;
  }>({ status: "idle", list: [] });
  const [day, setDay] = useState("");
  const [slotId, setSlotId] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const [failMessage, setFailMessage] = useState("");
  const [booked, setBooked] = useState<Booked | null>(null);
  const [announce, setAnnounce] = useState("");

  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const bookedRef = useRef<HTMLHeadingElement>(null);
  const daySelectRef = useRef<HTMLSelectElement>(null);

  // ZIP code or city from the ZIP box on other pages (?location=).
  useEffect(() => {
    const place = new URLSearchParams(window.location.search)
      .get("location")
      ?.trim()
      .slice(0, 60);
    const form = formRef.current;
    if (!place || !form) return;
    const name = /^\d{5}(-\d{4})?$/.test(place) ? "zip" : "city";
    const field = form.elements.namedItem(name);
    if (field instanceof HTMLInputElement && !field.value) field.value = place;
  }, []);

  useEffect(() => {
    if (booked) bookedRef.current?.focus();
  }, [booked]);

  if (!b) return null;

  const sqftNum = Number(sqft.replace(/[,\s]/g, ""));
  const home = homeSchema.safeParse({ stories, sqft: sqftNum, addOns });
  const price = home.success ? bookingPrice(business.pricing, home.data) : null;
  const minutes = home.success ? jobMinutes(b, sqftNum, stories) : undefined;
  const stale =
    slots.status === "ready" &&
    minutes !== undefined &&
    slots.minutes !== minutes;
  const days = slotsByDay(slots.list);
  const chosen = slots.list.find((s) => s.id === slotId);

  function homeErrors(): Errors | null {
    if (home.success) return null;
    const next: Errors = {};
    for (const issue of home.error.issues) {
      const key = String(issue.path[0]) as BookingField;
      if (bookingFieldOrder.includes(key)) next[key] ??= issue.message;
    }
    return next;
  }

  async function loadSlots() {
    const bad = homeErrors();
    if (bad || minutes === undefined) {
      setErrors(bad ?? {});
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setErrors({});
    setSlotId("");
    setSlots({ status: "loading", list: [], minutes });
    setAnnounce("Looking for open times…");

    let list: PublicSlot[] = [];
    if (demo) {
      list = demoSlots(minutes);
    } else {
      try {
        const res = await fetch(
          `/api/booking/slots?sqft=${sqftNum}&stories=${stories}`,
          { headers: { Accept: "application/json" } },
        );
        const body = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          slots?: PublicSlot[];
        };
        if (!res.ok || !body.ok || !body.slots) {
          const message =
            res.status === 429
              ? "Too many tries in a short time. Please wait a few minutes."
              : "Open times could not be loaded right now.";
          setSlots({ status: "error", list: [], minutes, message });
          setAnnounce(message);
          return;
        }
        list = body.slots;
      } catch {
        const message =
          "Open times could not be loaded. Please check your connection.";
        setSlots({ status: "error", list: [], minutes, message });
        setAnnounce(message);
        return;
      }
    }
    setSlots({ status: "ready", list, minutes });
    setDay(list[0]?.date ?? "");
    const dayCount = new Set(list.map((s) => s.date)).size;
    setAnnounce(
      list.length === 0
        ? `No open times in the next ${b?.maxDaysAhead ?? 30} days.`
        : `${dayCount} ${dayCount === 1 ? "day has" : "days have"} open times. Pick a day, then an arrival window.`,
    );
    if (list.length > 0)
      requestAnimationFrame(() => daySelectRef.current?.focus());
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!b) return;
    const data = new FormData(e.currentTarget);
    const text = (k: string) => String(data.get(k) ?? "");
    const payload = {
      stories,
      sqft: sqftNum,
      addOns,
      slot: stale ? "" : slotId,
      name: text("name"),
      phone: text("phone"),
      email: text("email"),
      street: text("street"),
      city: text("city"),
      zip: text("zip"),
      notes: text("notes"),
      consent: text("consent"),
      company: text("company"),
    };
    const parsed = bookingSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]) as BookingField;
        if (bookingFieldOrder.includes(key)) next[key] ??= issue.message;
      }
      setErrors(next);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setErrors({});
    setStatus("sending");

    if (demo) {
      const d = parsed.data;
      setBooked({
        token: "",
        slot: chosen ?? { id: d.slot, date: "", day: "", window: "" },
        price: price?.total ?? 0,
        address: `${d.street}, ${d.city}, ${business.state} ${d.zip}`,
        emailed: false,
        ics: { uid: "preview@gutter-guys", start: 0, end: 0 },
      });
      setStatus("idle");
      return;
    }

    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(parsed.data),
      });
      const body = (await res.json().catch(() => ({}))) as Partial<Booked> & {
        ok?: boolean;
        error?: string;
        issues?: { path: string; message: string }[];
      };
      if (res.ok && body.ok && body.token && body.slot) {
        trackEvent({
          name: "Booking Made",
          props: { stories, addOns: Object.keys(parsed.data.addOns).length },
        });
        setBooked(body as Booked);
        setStatus("idle");
        return;
      }
      if (res.status === 409) {
        setStatus("idle");
        setErrors({
          slot: "Sorry, that window was just taken. Please pick another time.",
        });
        await loadSlots();
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
      if (res.status === 400 && body.issues) {
        const next: Errors = {};
        for (const i of body.issues) next[i.path as BookingField] ??= i.message;
        setErrors(next);
        setStatus("idle");
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
      setFailMessage(
        res.status === 429
          ? "Too many tries in a short time. Please wait a few minutes."
          : "Your booking could not be made right now.",
      );
      setStatus("failed");
    } catch {
      setFailMessage(
        "Your booking could not be sent. Please check your connection.",
      );
      setStatus("failed");
    }
  }

  if (booked)
    return <BookedPanel booked={booked} demo={demo} headingRef={bookedRef} />;

  const errorList = bookingFieldOrder
    .filter((k) => errors[k])
    .map((k) => [k, errors[k]!] as const);
  const describedBy = (name: BookingField, hint?: boolean) =>
    [
      errors[name] ? `${fieldId(name)}-error` : "",
      hint ? `${fieldId(name)}-hint` : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  // Error links jump to the first control of a group.
  const errorTarget = (k: BookingField) =>
    k === "stories"
      ? fieldId("stories-1")
      : k === "slot"
        ? slots.list.length > 0
          ? fieldId("day")
          : fieldId("find-times")
        : fieldId(k);

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="grid gap-6">
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      {demo ? (
        <p className="rounded-lg border-2 border-dashed border-steel bg-white p-4">
          <strong>Preview only.</strong> Times below are samples and nothing is
          booked or sent. Booking goes live once prices are set and the Google
          Calendar is connected (see docs/BOOKING_SETUP.md).
        </p>
      ) : null}

      <div ref={summaryRef} tabIndex={-1} aria-live="assertive">
        {errorList.length > 0 ? (
          <div className="rounded-lg border-2 border-red-700 bg-red-50 p-4">
            <h2 className="font-display text-lg text-red-900">
              Please check {errorList.length === 1 ? "this" : "these"}:
            </h2>
            <ul className="mt-2 grid gap-1">
              {errorList.map(([k, msg]) => (
                <li key={k}>
                  <a
                    href={`#${errorTarget(k)}`}
                    className="text-red-900 underline"
                  >
                    {msg}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {/* Step 1 */}
      <section aria-labelledby={fieldId("step1")} className={cardClass}>
        <h2 id={fieldId("step1")} className="text-2xl">
          1. Your home
        </h2>

        <fieldset
          className="mt-5"
          aria-describedby={
            errors.stories ? `${fieldId("stories")}-error` : undefined
          }
        >
          <legend className="font-semibold">How many stories?</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {([1, 2, 3] as const).map((n) => (
              <label
                key={n}
                className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border-2 border-line px-4 has-checked:border-navy has-checked:bg-off-white"
              >
                <input
                  id={fieldId(`stories-${n}`)}
                  type="radio"
                  name="stories"
                  value={n}
                  checked={stories === n}
                  onChange={() => setStories(n)}
                  className="size-5 accent-navy"
                />
                {n === 3 ? "3 or more" : n}
              </label>
            ))}
          </div>
          <FieldError
            id={`${fieldId("stories")}-error`}
            message={errors.stories}
          />
        </fieldset>

        <div className="mt-5">
          <label htmlFor={fieldId("sqft")} className="font-semibold">
            Home size in square feet{" "}
            <span className="font-normal text-steel">(required)</span>
          </label>
          <input
            id={fieldId("sqft")}
            inputMode="numeric"
            autoComplete="off"
            value={sqft}
            onChange={(e) => setSqft(e.target.value.slice(0, 7))}
            aria-invalid={errors.sqft ? true : undefined}
            aria-describedby={describedBy("sqft", true)}
            className={`${inputClass} max-w-xs`}
          />
          <p id={`${fieldId("sqft")}-hint`} className="mt-1 text-sm text-steel">
            The living area, as on a real estate listing or your county property
            record. For example: 1800.
          </p>
          <FieldError id={`${fieldId("sqft")}-error`} message={errors.sqft} />
        </div>

        {bookableAddOns.length > 0 ? (
          <fieldset className="mt-5">
            <legend className="font-semibold">Add to the job (optional)</legend>
            <div className="mt-2 grid gap-3">
              {bookableAddOns.map((a) => {
                const qty = addOns[a.slug] ?? 0;
                return (
                  <div
                    key={a.slug}
                    className="rounded-lg border-2 border-line p-3"
                  >
                    <label className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={qty > 0}
                        onChange={(e) =>
                          setAddOns((prev) => ({
                            ...prev,
                            [a.slug]: e.target.checked
                              ? a.unit === "downspout"
                                ? (a.defaultQty ?? 1)
                                : 1
                              : 0,
                          }))
                        }
                        className="mt-1 size-5 shrink-0 accent-navy"
                      />
                      <span>
                        <span className="font-semibold">{a.label}</span>{" "}
                        <span className="text-muted">
                          {formatMoney(a.price)}
                          {a.unit === "downspout" ? " per downspout" : ""}
                        </span>
                      </span>
                    </label>
                    {a.unit === "downspout" && qty > 0 ? (
                      <div className="mt-3 ml-8">
                        <label
                          htmlFor={fieldId(`qty-${a.slug}`)}
                          className="font-semibold"
                        >
                          How many downspouts?
                        </label>
                        <input
                          id={fieldId(`qty-${a.slug}`)}
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={40}
                          value={qty}
                          onChange={(e) =>
                            setAddOns((prev) => ({
                              ...prev,
                              [a.slug]: Math.max(
                                1,
                                Math.min(
                                  40,
                                  Math.floor(Number(e.target.value) || 1),
                                ),
                              ),
                            }))
                          }
                          className={`${inputClass} max-w-28`}
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </fieldset>
        ) : null}

        <div className="mt-6 rounded-lg bg-off-white p-4" aria-live="polite">
          {price ? (
            <>
              <p className="font-display text-3xl text-navy">
                Your price: {formatMoney(price.total)}
              </p>
              {price.lines.length > 1 ? (
                <ul className="mt-2 grid gap-1 text-muted">
                  {price.lines.map((l) => (
                    <li key={l.label}>
                      {l.label}: {formatMoney(l.range[0])}
                    </li>
                  ))}
                </ul>
              ) : null}
              {price.total === business.pricing.minimumJob ? (
                <p className="mt-1 text-muted">
                  This is our minimum job price.
                </p>
              ) : null}
              <p className="mt-2 text-sm text-muted">
                Fixed for the size you enter. If the home is much bigger, we
                tell you the new price before we start, and you can cancel at no
                charge.
              </p>
            </>
          ) : (
            <p className="text-muted">
              Enter your home size to see your price.
            </p>
          )}
        </div>
      </section>

      {/* Step 2 */}
      <section aria-labelledby={fieldId("step2")} className={cardClass}>
        <h2 id={fieldId("step2")} className="text-2xl">
          2. Pick a day and arrival window
        </h2>
        <p className="mt-2 text-muted">
          We arrive within the two-hour window you pick.{" "}
          {demo ? "" : "Open times come straight from our calendar."}
        </p>

        {slots.status !== "ready" || stale ? (
          <div className="mt-5">
            {stale ? (
              <p className="mb-3 font-semibold">
                Your home details changed, so the job length may have too.
                Please look at the open times again.
              </p>
            ) : null}
            <button
              id={fieldId("find-times")}
              type="button"
              onClick={loadSlots}
              disabled={slots.status === "loading"}
              aria-describedby={
                errors.slot ? `${fieldId("slot")}-error` : undefined
              }
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-navy px-5 py-3 font-semibold text-white hover:bg-navy-soft disabled:opacity-70"
            >
              {slots.status === "loading"
                ? "Finding open times…"
                : "Show open times"}
            </button>
            {slots.status === "error" ? (
              <p className="mt-3 font-semibold text-red-800">
                {slots.message} Please {verb}{" "}
                <a href={`tel:${business.phone.e164}`} className="underline">
                  {business.phone.display}
                </a>{" "}
                to book.
              </p>
            ) : null}
          </div>
        ) : days.length === 0 ? (
          <p className="mt-5 font-semibold">
            No open times in the next {b.maxDaysAhead} days. Please {verb}{" "}
            <a href={`tel:${business.phone.e164}`} className="underline">
              {business.phone.display}
            </a>{" "}
            and we will find a time.
          </p>
        ) : (
          <div className="mt-5 grid gap-5">
            <div>
              <label htmlFor={fieldId("day")} className="font-semibold">
                Day
              </label>
              <select
                ref={daySelectRef}
                id={fieldId("day")}
                value={day}
                onChange={(e) => {
                  setDay(e.target.value);
                  setSlotId("");
                }}
                className={`${inputClass} max-w-sm`}
              >
                {days.map((d) => (
                  <option key={d.date} value={d.date}>
                    {formatDay(d.date)} ({d.slots.length}{" "}
                    {d.slots.length === 1 ? "time" : "times"})
                  </option>
                ))}
              </select>
            </div>
            <fieldset
              aria-describedby={
                errors.slot ? `${fieldId("slot")}-error` : undefined
              }
            >
              <legend className="font-semibold">Arrival window</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {slots.list
                  .filter((s) => s.date === day)
                  .map((s) => (
                    <label
                      key={s.id}
                      className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-2 border-line px-4 has-checked:border-navy has-checked:bg-off-white"
                    >
                      <input
                        type="radio"
                        name="slot"
                        value={s.id}
                        checked={slotId === s.id}
                        onChange={() => setSlotId(s.id)}
                        className="size-5 accent-navy"
                      />
                      {s.window}
                    </label>
                  ))}
              </div>
            </fieldset>
          </div>
        )}
        <FieldError id={`${fieldId("slot")}-error`} message={errors.slot} />
      </section>

      {/* Step 3 */}
      <section aria-labelledby={fieldId("step3")} className={cardClass}>
        <h2 id={fieldId("step3")} className="text-2xl">
          3. Your details
        </h2>
        <p className="mt-2 text-muted">
          We need these to do the job and to reach you about it. Nothing else.
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <TextField
            id={fieldId("name")}
            name="name"
            label="Your name"
            autoComplete="name"
            maxLength={100}
            error={errors.name}
            describedBy={describedBy("name")}
          />
          <TextField
            id={fieldId("phone")}
            name="phone"
            label="Phone"
            type="tel"
            autoComplete="tel"
            maxLength={30}
            error={errors.phone}
            describedBy={describedBy("phone", true)}
            hint="For the day of the job."
          />
          <TextField
            id={fieldId("email")}
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            maxLength={200}
            error={errors.email}
            describedBy={describedBy("email", true)}
            hint="For your confirmation and cancel link."
            className="sm:col-span-2"
          />
          <TextField
            id={fieldId("street")}
            name="street"
            label="Street address of the home"
            autoComplete="street-address"
            maxLength={120}
            error={errors.street}
            describedBy={describedBy("street")}
            className="sm:col-span-2"
          />
          <TextField
            id={fieldId("city")}
            name="city"
            label="City"
            autoComplete="address-level2"
            maxLength={60}
            error={errors.city}
            describedBy={describedBy("city")}
          />
          <TextField
            id={fieldId("zip")}
            name="zip"
            label="ZIP code"
            autoComplete="postal-code"
            inputMode="numeric"
            maxLength={10}
            error={errors.zip}
            describedBy={describedBy("zip")}
          />
          <div className="sm:col-span-2">
            <label htmlFor={fieldId("notes")} className="font-semibold">
              Anything we should know?{" "}
              <span className="font-normal text-steel">(optional)</span>
            </label>
            <textarea
              id={fieldId("notes")}
              name="notes"
              rows={3}
              maxLength={500}
              aria-invalid={errors.notes ? true : undefined}
              aria-describedby={describedBy("notes", true)}
              className={inputClass}
            />
            <p
              id={`${fieldId("notes")}-hint`}
              className="mt-1 text-sm text-steel"
            >
              For example: a gate code, pets in the yard, or where to park.
            </p>
            <FieldError
              id={`${fieldId("notes")}-error`}
              message={errors.notes}
            />
          </div>
        </div>
      </section>

      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor={fieldId("company")}>Company (leave this empty)</label>
        <input
          id={fieldId("company")}
          name="company"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className={cardClass}>
        {chosen && price && !stale ? (
          <p className="text-lg">
            <span className="font-semibold">Gutter cleaning</span> on{" "}
            {chosen.day}, arrival window {chosen.window}, for{" "}
            <span className="font-semibold">{formatMoney(price.total)}</span>.
            Nothing to pay now.
          </p>
        ) : (
          <p className="text-muted">
            Pick a time above to see your booking here.
          </p>
        )}
        <div className="mt-5 flex items-start gap-3">
          <input
            id={fieldId("consent")}
            name="consent"
            type="checkbox"
            value="yes"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={describedBy("consent")}
            className="mt-1 size-6 shrink-0 accent-navy"
          />
          <label htmlFor={fieldId("consent")} className="font-semibold">
            I agree to the{" "}
            <Link href="/terms#booking" className="underline">
              booking terms
            </Link>{" "}
            and that {business.name} may contact me by phone, text or email
            about this booking.{" "}
            <span className="font-normal text-steel">(required)</span>
          </label>
        </div>
        <FieldError
          id={`${fieldId("consent")}-error`}
          message={errors.consent}
        />
        <p className="mt-3 text-sm text-steel">
          See our{" "}
          <Link href="/privacy" className="underline">
            privacy policy
          </Link>{" "}
          for how we use your details.
        </p>

        <button
          type="submit"
          disabled={status === "sending"}
          className="mt-5 inline-flex min-h-12 items-center justify-center rounded-lg bg-sky px-6 py-3 text-lg font-semibold text-navy hover:bg-sky-deep disabled:opacity-70"
        >
          {status === "sending"
            ? "Booking…"
            : price
              ? `Book for ${formatMoney(price.total)}`
              : "Book this time"}
        </button>
        {status === "failed" ? (
          <p className="mt-3 font-semibold text-red-800" role="alert">
            {failMessage} Please {verb}{" "}
            <a href={`tel:${business.phone.e164}`} className="underline">
              {business.phone.display}
            </a>{" "}
            and we will book you in.
          </p>
        ) : null}
      </div>
    </form>
  );
}

/** Sample times for the preview: every window the rules allow, from now. */
function demoSlots(minutes: number): PublicSlot[] {
  const b = business.booking;
  if (!b) return [];
  return candidateSlots(b, Date.now(), minutes).map((s) => ({
    id: s.id,
    date: s.date,
    day: formatDay(s.date),
    window: formatWindow(s, b.timeZone),
  }));
}

function BookedPanel({
  booked,
  demo,
  headingRef,
}: {
  booked: Booked;
  demo: boolean;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const ics = buildIcs({
    uid: booked.ics.uid,
    start: booked.ics.start,
    end: booked.ics.end,
    summary: `Gutter cleaning with ${business.name}`,
    location: booked.address,
    description: `${business.name} arrival window: ${booked.slot.window}. Price ${formatMoney(booked.price)}. Questions: ${business.phone.display}.`,
  });
  return (
    <div
      className="rounded-card bg-white p-6 ring-2 ring-navy sm:p-8"
      role="status"
    >
      <h2 ref={headingRef} tabIndex={-1} className="text-3xl">
        {demo ? "Preview: this is what customers see" : "You are booked"}
      </h2>
      {demo ? (
        <p className="mt-3 rounded-lg border-2 border-dashed border-steel p-3">
          Nothing was booked and no one was notified.
        </p>
      ) : null}
      <dl className="mt-5 grid gap-3 text-lg sm:grid-cols-[auto_1fr] sm:gap-x-6">
        <dt className="font-semibold">Service</dt>
        <dd>Gutter cleaning</dd>
        <dt className="font-semibold">When</dt>
        <dd>
          {booked.slot.day}, arrival window {booked.slot.window}.
        </dd>
        <dt className="font-semibold">Where</dt>
        <dd>{booked.address}</dd>
        <dt className="font-semibold">Price</dt>
        <dd>{formatMoney(booked.price)}. Nothing to pay now.</dd>
      </dl>
      <p className="mt-5">
        {booked.emailed
          ? "We emailed these details to you, with a link to cancel."
          : "Please save these details. Add the booking to your calendar, and keep the cancel link below."}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        {demo ? null : (
          <>
            <a
              href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`}
              download="gutter-cleaning.ics"
              className="inline-flex min-h-12 items-center rounded-lg bg-navy px-5 font-semibold text-white no-underline hover:bg-navy-soft"
            >
              Add to my calendar
            </a>
            <Link
              href={`/book/manage#${booked.token}`}
              className="inline-flex min-h-12 items-center rounded-lg border-2 border-navy px-5 font-semibold text-navy no-underline hover:bg-navy hover:text-white"
            >
              Cancel this booking
            </Link>
          </>
        )}
      </div>
      <p className="mt-5">
        To change the time, {verb}{" "}
        <a
          href={`tel:${business.phone.e164}`}
          className="font-semibold underline"
        >
          {business.phone.display}
        </a>
        .
      </p>
    </div>
  );
}

function TextField({
  id,
  name,
  label,
  type = "text",
  autoComplete,
  inputMode,
  maxLength,
  error,
  describedBy,
  hint,
  className = "",
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  inputMode?: "numeric" | "text";
  maxLength?: number;
  error?: string;
  describedBy?: string;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="font-semibold">
        {label} <span className="font-normal text-steel">(required)</span>
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={inputClass}
      />
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-steel">
          {hint}
        </p>
      ) : null}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 font-semibold text-red-800">
      {message}
    </p>
  );
}
