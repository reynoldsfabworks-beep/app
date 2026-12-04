"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { business } from "@config/business";
import { trackEvent } from "@/lib/analytics";
import {
  buildIcs,
  candidateSlots,
  formatDay,
  formatWindow,
  slotsByDay,
} from "@/lib/booking";
import {
  visitFieldOrder,
  visitSchema,
  visitServiceOptions,
  type VisitField,
} from "@/lib/bookingSchema";

type PublicSlot = { id: string; date: string; day: string; window: string };
type Errors = Partial<Record<VisitField, string>>;
type Booked = {
  token: string;
  slot: PublicSlot;
  address: string;
  services: string[];
  emailed: boolean;
  ics: { uid: string; start: number; end: number };
};
type SlotState =
  | { status: "loading"; list: PublicSlot[] }
  | { status: "ready"; list: PublicSlot[] }
  | { status: "error"; list: PublicSlot[]; message: string };

export const inputClass =
  "mt-2 block min-h-12 w-full rounded-lg border-2 border-line bg-white px-3 py-2 text-base text-navy aria-invalid:border-red-700";
export const cardClass = "rounded-card bg-white p-5 ring-1 ring-line sm:p-7";
const verb = business.phone.texts ? "call or text" : "call";

/** Sample times for the preview: every window the rules allow, from now. */
function demoSlots(): PublicSlot[] {
  const b = business.booking;
  if (!b) return [];
  return candidateSlots(b, Date.now()).map((s) => ({
    id: s.id,
    date: s.date,
    day: formatDay(s.date),
    window: formatWindow(s, b.timeZone),
  }));
}

const labelsFor = (values: string[]) =>
  values.map((v) => visitServiceOptions.find((o) => o.value === v)?.label ?? v);

/**
 * Book a free quote visit: what needs quoting, a day and arrival window from
 * the live calendar, then where and how to reach the customer. In `demo`
 * mode (preview builds before booking is live) the times are samples and
 * nothing is saved or sent.
 */
export function BookingForm({ demo = false }: { demo?: boolean }) {
  const uid = useId();
  const fieldId = (name: string) => `${uid}-${name}`;
  const b = business.booking;

  const [services, setServices] = useState<string[]>([]);
  const [slots, setSlots] = useState<SlotState>({
    status: "loading",
    list: [],
  });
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

  const loadSlots = useCallback(async () => {
    setSlots({ status: "loading", list: [] });
    let list: PublicSlot[] = [];
    if (demo) {
      list = demoSlots();
    } else {
      try {
        const res = await fetch("/api/booking/slots", {
          headers: { Accept: "application/json" },
        });
        const body = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          slots?: PublicSlot[];
        };
        if (!res.ok || !body.ok || !body.slots) {
          setSlots({
            status: "error",
            list: [],
            message:
              res.status === 429
                ? "Too many tries in a short time. Please wait a few minutes."
                : "Open times could not be loaded right now.",
          });
          return;
        }
        list = body.slots;
      } catch {
        setSlots({
          status: "error",
          list: [],
          message:
            "Open times could not be loaded. Please check your connection.",
        });
        return;
      }
    }
    setSlots({ status: "ready", list });
    setDay((d) => (list.some((s) => s.date === d) ? d : (list[0]?.date ?? "")));
    setSlotId((id) => (list.some((s) => s.id === id) ? id : ""));
  }, [demo]);

  // Open times load as soon as the page does.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads data once on mount
    void loadSlots();
  }, [loadSlots]);

  // Carry over the service (?service=) and ZIP code or city (?location=).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get("service");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after hydration
    if (s && visitServiceOptions.some((o) => o.value === s)) setServices([s]);
    const place = params.get("location")?.trim().slice(0, 60);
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

  const days = slotsByDay(slots.list);
  const chosen = slots.list.find((s) => s.id === slotId);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (k: string) => String(data.get(k) ?? "");
    const parsed = visitSchema.safeParse({
      services,
      slot: slotId,
      name: text("name"),
      phone: text("phone"),
      email: text("email").trim(),
      street: text("street"),
      city: text("city"),
      zip: text("zip"),
      notes: text("notes"),
      consent: text("consent"),
      company: text("company"),
    });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]) as VisitField;
        if (visitFieldOrder.includes(key)) next[key] ??= issue.message;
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
        address: `${d.street}, ${d.city}, ${business.state} ${d.zip}`,
        services: labelsFor(d.services),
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
          name: "Quote Visit Booked",
          props: { services: parsed.data.services.length },
        });
        setBooked(body as Booked);
        setStatus("idle");
        return;
      }
      if (res.status === 409) {
        setStatus("idle");
        setErrors({
          slot: "Sorry, that time was just taken. Please pick another.",
        });
        await loadSlots();
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
      if (res.status === 400 && body.issues) {
        const next: Errors = {};
        for (const i of body.issues) next[i.path as VisitField] ??= i.message;
        setErrors(next);
        setStatus("idle");
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
      setFailMessage(
        res.status === 429
          ? "Too many tries in a short time. Please wait a few minutes."
          : res.status === 503 && body.error === "busy"
            ? "Lots of people are booking right now. Please try again."
            : body.error === "outside_visit_zone"
              ? "Quote visits are only for homes near our base. For your ZIP code, book the job online at a set price, or send photos for a price."
              : "Your visit could not be booked right now.",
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

  const errorList = visitFieldOrder
    .filter((k) => errors[k])
    .map((k) => [k, errors[k]!] as const);
  const describedBy = (name: VisitField, hint?: boolean) =>
    [
      errors[name] ? `${fieldId(name)}-error` : "",
      hint ? `${fieldId(name)}-hint` : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  // Error links jump to the first control of a group.
  const errorTarget = (k: VisitField) =>
    k === "services"
      ? fieldId(`service-${visitServiceOptions[0].value}`)
      : k === "slot"
        ? days.length > 0
          ? fieldId("day")
          : fieldId("times")
        : fieldId(k);

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="grid gap-6">
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      {demo ? (
        <p className="rounded-lg border-2 border-dashed border-steel bg-white p-4">
          <strong>Preview only.</strong> The times below are samples and nothing
          is booked or sent. Booking goes live once the calendar is set up (see
          docs/BOOKING_SETUP.md).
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
          1. What do you need a quote for?
        </h2>
        <fieldset
          className="mt-4"
          aria-describedby={[
            errors.services ? `${fieldId("services")}-error` : "",
            `${fieldId("services")}-hint`,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <legend className="font-semibold">
            Services{" "}
            <span className="font-normal text-steel">
              (pick all that apply)
            </span>
          </legend>
          <p
            id={`${fieldId("services")}-hint`}
            className="mt-1 text-sm text-steel"
          >
            Not sure? Pick &ldquo;Not sure yet&rdquo; and tell us about it
            below.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {visitServiceOptions.map((o) => (
              <label
                key={o.value}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-2 border-line px-4 py-2 has-checked:border-navy has-checked:bg-off-white"
              >
                <input
                  id={fieldId(`service-${o.value}`)}
                  type="checkbox"
                  checked={services.includes(o.value)}
                  onChange={(e) =>
                    setServices((prev) =>
                      e.target.checked
                        ? [...prev, o.value]
                        : prev.filter((v) => v !== o.value),
                    )
                  }
                  className="size-5 shrink-0 accent-navy"
                />
                {o.label}
              </label>
            ))}
          </div>
          <FieldError
            id={`${fieldId("services")}-error`}
            message={errors.services}
          />
        </fieldset>
      </section>

      {/* Step 2 */}
      <section aria-labelledby={fieldId("step2")} className={cardClass}>
        <h2 id={fieldId("step2")} className="text-2xl">
          2. Pick a day and arrival window
        </h2>
        <p className="mt-2 text-muted">
          We arrive within the two-hour window you pick. The visit takes about{" "}
          {b.visitMinutes} minutes.{" "}
          {demo ? "" : "Times already taken are not shown."}
        </p>

        {slots.status === "loading" ? (
          <p
            id={fieldId("times")}
            tabIndex={-1}
            className="mt-5 font-semibold"
            role="status"
          >
            Finding open times…
          </p>
        ) : slots.status === "error" ? (
          <div id={fieldId("times")} tabIndex={-1} className="mt-5">
            <p className="font-semibold text-red-800">
              {slots.message} Please try again, or {verb}{" "}
              <a href={`tel:${business.phone.e164}`} className="underline">
                {business.phone.display}
              </a>{" "}
              to book.
            </p>
            <button
              type="button"
              onClick={() => void loadSlots()}
              className="mt-3 inline-flex min-h-12 items-center justify-center rounded-lg bg-navy px-5 py-3 font-semibold text-white hover:bg-navy-soft"
            >
              Try again
            </button>
          </div>
        ) : days.length === 0 ? (
          <p id={fieldId("times")} tabIndex={-1} className="mt-5 font-semibold">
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
                id={fieldId("day")}
                value={day}
                onChange={(e) => {
                  setDay(e.target.value);
                  setSlotId("");
                  const n = slots.list.filter(
                    (s) => s.date === e.target.value,
                  ).length;
                  setAnnounce(
                    `${n} arrival ${n === 1 ? "window" : "windows"} open.`,
                  );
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
          3. Where is the home, and how do we reach you?
        </h2>
        <p className="mt-2 text-muted">
          We use these to come to the right place and to reach you about the
          visit. Nothing else.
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
            hint="For the day of the visit."
          />
          <TextField
            id={fieldId("email")}
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            maxLength={200}
            optional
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
              Tell us about the job{" "}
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
              For example: what needs fixing, a gate code, or pets in the yard.
              {business.phone.texts
                ? ` You can also text photos to ${business.phone.display}.`
                : ""}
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
        {chosen ? (
          <p className="text-lg">
            <span className="font-semibold">Free quote visit</span> on{" "}
            {chosen.day}, arrival window {chosen.window}. No charge, and no
            obligation to go ahead.
          </p>
        ) : (
          <p className="text-muted">
            Pick a time above to see your visit here.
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
            about this visit.{" "}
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
          {status === "sending" ? "Booking…" : "Book my free quote visit"}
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
    now: booked.ics.start,
    summary: `Free quote visit with ${business.name}`,
    location: booked.address,
    description: `${business.name} arrives in this window to look at the job and give you a price. Questions: ${business.phone.display}.`,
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
        <dt className="font-semibold">Visit</dt>
        <dd>Free quote: {booked.services.join(", ")}</dd>
        <dt className="font-semibold">When</dt>
        <dd>
          {booked.slot.day}, arrival window {booked.slot.window}.
        </dd>
        <dt className="font-semibold">Where</dt>
        <dd>{booked.address}</dd>
      </dl>
      <p className="mt-5">
        We will look at the job and give you a price. The quote is free, and you
        are under no obligation to go ahead.
      </p>
      <p className="mt-3">
        {booked.emailed
          ? "We emailed these details to you, with a link to cancel."
          : "Please save these details: add the visit to your calendar, and keep the cancel link below."}
      </p>
      {demo ? null : (
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`}
            download="quote-visit.ics"
            className="inline-flex min-h-12 items-center rounded-lg bg-navy px-5 font-semibold text-white no-underline hover:bg-navy-soft"
          >
            Add to my calendar
          </a>
          <Link
            href={`/quote/manage#${booked.token}`}
            className="inline-flex min-h-12 items-center rounded-lg border-2 border-navy px-5 font-semibold text-navy no-underline hover:bg-navy hover:text-white"
          >
            Cancel this visit
          </Link>
        </div>
      )}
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

export function TextField({
  id,
  name,
  label,
  type = "text",
  autoComplete,
  inputMode,
  maxLength,
  optional = false,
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
  optional?: boolean;
  error?: string;
  describedBy?: string;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="font-semibold">
        {label}{" "}
        <span className="font-normal text-steel">
          ({optional ? "optional" : "required"})
        </span>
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

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 font-semibold text-red-800">
      {message}
    </p>
  );
}
