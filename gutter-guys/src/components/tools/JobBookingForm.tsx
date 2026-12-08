"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { business } from "@config/business";
import { enabledServices } from "@config/services";
import {
  jobsDoneBy,
  neighborDiscount,
  offers,
  prepayYear,
  referral,
  secondPlan,
  tripFees,
  type Offer,
} from "@config/offers";
import { trackEvent } from "@/lib/analytics";
import {
  addMonths,
  buildIcs,
  candidateSlots,
  formatDay,
  formatMonth,
  formatWindow,
  slotsByDay,
  type JobLength,
} from "@/lib/booking";
import { jobSchema } from "@/lib/bookingSchema";
import { prepayFor } from "@/lib/homePlans";
import {
  bestPromo,
  promoSavingLabel,
  type PromoDeal,
} from "@/lib/promoDiscount";
import {
  MAX_SQFT,
  MIN_SQFT,
  dollars,
  formatMinutes,
  fromPrice,
  getOffer,
  inSeason,
  planAllowed,
  priceText,
  quoteJob,
  seasonText,
  type JobInput,
  type JobQuote,
  type QuoteError,
} from "@/lib/jobPrice";
import { workPromise } from "@/lib/workPromise";
import { zipZone } from "@/lib/zipZones";
import { FieldError, TextField, cardClass, inputClass } from "./BookingForm";
import { SavePrice } from "./SavePrice";

type PublicSlot = {
  id: string;
  date: string;
  day: string;
  window: string;
  /** We already have a job in this ZIP code that day. */
  nearby?: boolean;
};
type SlotState =
  | { status: "idle"; list: PublicSlot[] }
  | { status: "loading"; list: PublicSlot[] }
  | { status: "ready"; list: PublicSlot[] }
  | { status: "error"; list: PublicSlot[]; message: string };

type Field =
  | "offer"
  | "size"
  | "option"
  | "qty"
  | "extra"
  | "plan"
  | "zip"
  | "slot"
  | "name"
  | "phone"
  | "email"
  | "street"
  | "city"
  | "notes"
  | "gift"
  | "consent";
const fieldOrder: Field[] = [
  "offer",
  "size",
  "option",
  "qty",
  "extra",
  "plan",
  "zip",
  "slot",
  "name",
  "phone",
  "email",
  "street",
  "city",
  "notes",
  "gift",
  "consent",
];
type Errors = Partial<Record<Field, string>>;

type Booked = {
  token: string;
  neighbor: string | null;
  slot: PublicSlot;
  address: string;
  job: {
    name: string;
    size: string;
    lines: { label: string; amount: number }[];
    tripFee: number;
    total: number;
    length: string;
    plan?: { label: string; perVisit: number };
    savings?: { label: string; amount: number }[];
    prepaid?: { visits: number; perVisit: number; total: number };
    gift?: { code: string; balance: number };
  };
  /** The customer's own referral code, for their share link. */
  refCode?: string;
  /** "December 2027", when they asked for a due-again text. */
  remindAround?: string;
  emailed: boolean;
  ics: { uid: string; start: number; end: number };
};

/** "a year", "6 months" */
const inAbout = (months: number) =>
  months === 12
    ? "a year"
    : months % 12 === 0
      ? `${months / 12} years`
      : `${months} months`;

const verb = business.phone.texts ? "call or text" : "call";
const sms = `sms:${business.phone.e164}`;

const quoteMessages: Record<QuoteError, [Field, string]> = {
  offer: ["offer", "Please choose a service."],
  size: [
    "size",
    `Please enter the home's size, between ${MIN_SQFT.toLocaleString("en-US")} and ${MAX_SQFT.toLocaleString("en-US")} sq ft.`,
  ],
  option: ["option", "Please choose a size."],
  qty: ["qty", "Please enter a number in the range shown."],
  extra: ["extra", "Please check the number for the extras."],
  plan: ["plan", "Please choose how often."],
  plan_zone: [
    "plan",
    "Repeat plans this often are only for homes near Newark. Pick one time, or text us.",
  ],
  zone: [
    "zip",
    "That ZIP code is outside the area we can book online. Please call or text us.",
  ],
};

/** Offer to preselect from ?offer= or ?service=. */
function offerFromUrl(params: URLSearchParams): Offer | undefined {
  const id = params.get("offer");
  if (id) return getOffer(id);
  const service = params.get("service");
  return service ? offers.find((o) => o.service === service) : undefined;
}

/** A fresh form for an offer: its defaults, nothing chosen yet. */
function freshInput(o: Offer): JobInput {
  const m = o.measure;
  return {
    offer: o.id,
    stories: m.kind === "home" ? 1 : undefined,
    sqft: undefined,
    option: undefined,
    qty: m.kind === "count" || m.kind === "hours" ? m.default : undefined,
    extras: {},
    plan: o.planOnly ? (o.plans?.[0]?.id ?? "") : "",
  };
}

function sampleSlots(job: JobLength, zip: string): PublicSlot[] {
  const b = business.booking;
  if (!b) return [];
  const all = candidateSlots(b, Date.now(), job);
  // Preview only: pretend we already work near this ZIP on the third day.
  const near = zip ? [...new Set(all.map((s) => s.date))][2] : undefined;
  return all.map((s) => ({
    id: s.id,
    date: s.date,
    day: formatDay(s.date),
    window: formatWindow(s, b.timeZone),
    ...(s.date === near ? { nearby: true } : {}),
  }));
}

/**
 * Book a job online at its price: choose the service, describe the job and
 * see the price as you go, pick a day and arrival window, then add the
 * address. The server prices the job again before it is booked. In `demo`
 * mode (preview builds) the times are samples and nothing is saved.
 */
/** "07:30" -> 450 */
const clockMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export function JobBookingForm({
  demo = false,
  deals = [],
}: {
  demo?: boolean;
  /** Promotions with money off running today (owner page, Promotions tab). */
  deals?: PromoDeal[];
}) {
  const uid = useId();
  const fieldId = (name: string) => `${uid}-${name}`;
  const b = business.booking;

  const [input, setInput] = useState<JobInput>({ offer: "", extras: {} });
  const [zip, setZip] = useState("");
  const [neighbor, setNeighbor] = useState("");
  /** A friend's referral code from ?ref=. */
  const [friendRef, setFriendRef] = useState("");
  const [slots, setSlots] = useState<SlotState>({ status: "idle", list: [] });
  const [day, setDay] = useState("");
  const [slotId, setSlotId] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const [failMessage, setFailMessage] = useState("");
  const [booked, setBooked] = useState<Booked | null>(null);
  /** Pay for the plan's first year up front. */
  const [prepay, setPrepay] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const bookedRef = useRef<HTMLHeadingElement>(null);

  const offer = getOffer(input.offer);
  // Business jobs (dumpster areas) say "property" where home jobs say "home".
  const place = enabledServices.find((s) => s.slug === offer?.service)
    ?.forBusinesses
    ? "property"
    : "home";
  const zip5 = /^\d{5}/.test(zip) ? zip.slice(0, 5) : "";
  const zone = zip5 ? zipZone(zip5) : null;
  const priced = offer ? quoteJob({ ...input, zip: zip5 || undefined }) : null;
  const quote = priced?.ok ? priced.quote : null;
  // The year paid up front, before any second-plan saving (the server
  // works out the exact amount).
  const year =
    quote?.plan && prepayYear
      ? prepayFor(quote.total, quote.plan.everyWeeks)
      : null;
  const prepaying = prepay && Boolean(year);
  const minutes = quote?.minutes ?? 0;
  const length: JobLength | null = minutes
    ? { workMinutes: minutes, doneBy: jobsDoneBy }
    : null;
  // No arrival window leaves enough daylight for a job this long.
  const tooLong =
    b && length
      ? !b.startTimes.some(
          (t) =>
            clockMinutes(t) + length.workMinutes <= clockMinutes(length.doneBy),
        )
      : false;
  // A running promotion that takes money off this job; the server takes the
  // same amount off when the job is booked.
  const deal =
    quote && !tooLong ? bestPromo(deals, quote.offer.id, quote.total) : null;

  // Read ?offer=, ?service=, ?plan=, ?location=, ?neighbor= and ?ref= once.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const o = offerFromUrl(params);
    const planId = params.get("plan") ?? "";
    const plan = o?.plans?.some((p) => p.id === planId) ? planId : undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after hydration
    if (o) setInput({ ...freshInput(o), ...(plan ? { plan } : {}) });
    const place = params.get("location")?.trim() ?? "";
    if (/^\d{5}(-\d{4})?$/.test(place)) setZip(place.slice(0, 5));
    const n = params.get("neighbor")?.trim() ?? "";
    if (/^v_[0-9a-f]{20}\.[A-Za-z0-9_-]{16}$/.test(n)) setNeighbor(n);
    const r = params.get("ref")?.trim() ?? "";
    if (/^r_[0-9a-f]{20}$/.test(r)) setFriendRef(r);
  }, []);

  const loadSlots = useCallback(
    async (job: JobLength, zipCode: string) => {
      setSlots((s) => ({ status: "loading", list: s.list }));
      let list: PublicSlot[] = [];
      if (demo) {
        list = sampleSlots(job, zipCode);
      } else {
        try {
          const res = await fetch(
            `/api/booking/slots?minutes=${job.workMinutes}${zipCode ? `&zip=${zipCode}` : ""}`,
            { headers: { Accept: "application/json" } },
          );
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
      setDay((d) =>
        list.some((s) => s.date === d) ? d : (list[0]?.date ?? ""),
      );
      setSlotId((id) => (list.some((s) => s.id === id) ? id : ""));
    },
    [demo],
  );

  // Open times depend on how long the job takes: reload when that changes.
  useEffect(() => {
    if (!minutes || tooLong) return;
    const t = setTimeout(
      () => void loadSlots({ workMinutes: minutes, doneBy: jobsDoneBy }, zip5),
      350,
    );
    return () => clearTimeout(t);
  }, [minutes, tooLong, loadSlots, zip5]);

  useEffect(() => {
    if (booked) bookedRef.current?.focus();
  }, [booked]);

  function choose(o: Offer) {
    setInput(freshInput(o));
    setErrors({});
  }

  const set = (patch: Partial<JobInput>) =>
    setInput((prev) => ({ ...prev, ...patch }));
  const setExtra = (id: string, n: number) =>
    setInput((prev) => ({ ...prev, extras: { ...prev.extras, [id]: n } }));

  if (!b) return null;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Errors = {};
    if (!offer) next.offer = quoteMessages.offer[1];
    const check = offer ? quoteJob({ ...input, zip: zip5 || undefined }) : null;
    if (check && !check.ok) {
      const [field, message] = quoteMessages[check.error];
      next[field] = message;
    }
    if (!zip5) next.zip = `Please enter the 5-digit ZIP code of the ${place}.`;
    if (tooLong)
      next.qty =
        "This job is too big for one day online. Please send photos for a price.";
    const data = new FormData(e.currentTarget);
    const text = (k: string) => String(data.get(k) ?? "");
    const parsed = jobSchema.safeParse({
      kind: "job",
      job: {
        offer: input.offer,
        stories: input.stories,
        sqft: input.sqft,
        option: input.option,
        qty: input.qty,
        extras: input.extras ?? {},
        plan: input.plan ?? "",
      },
      slot: slotId,
      neighbor,
      ref: friendRef,
      name: text("name"),
      phone: text("phone"),
      email: text("email").trim(),
      street: text("street"),
      city: text("city"),
      zip: zip5,
      notes: text("notes"),
      consent: text("consent"),
      remind: text("remind"),
      prepay: prepaying ? "yes" : "",
      gift: text("gift"),
      company: text("company"),
    });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]) as Field;
        if (fieldOrder.includes(key)) next[key] ??= issue.message;
      }
    }
    if (Object.keys(next).length > 0 || !parsed.success || !quote) {
      setErrors(next);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setErrors({});
    setStatus("sending");

    if (demo) {
      const d = parsed.data;
      const slot = slots.list.find((s) => s.id === slotId) ?? {
        id: d.slot,
        date: "",
        day: "",
        window: "",
      };
      const months = quote.offer.remindMonths;
      const promoOff = deal?.amount ?? 0;
      const afterPromo = quote.total - promoOff;
      const friendOff =
        friendRef && referral
          ? Math.min(
              afterPromo,
              Math.round((afterPromo * referral.friendPercent) / 100),
            )
          : 0;
      const savings = [
        ...(deal
          ? [{ label: promoSavingLabel(deal.deal.headline), amount: promoOff }]
          : []),
        ...(friendOff ? [{ label: "Friend referral", amount: friendOff }] : []),
      ];
      setBooked({
        token: "",
        neighbor: null,
        slot,
        ...(referral ? { refCode: `r_${"0".repeat(20)}` } : {}),
        ...(d.remind === "yes" && months && !quote.plan && slot.date
          ? { remindAround: formatMonth(addMonths(slot.date, months)) }
          : {}),
        address: `${d.street}, ${d.city}, ${business.state} ${d.zip}`,
        job: {
          name: quote.offer.name,
          size: quote.size,
          lines: quote.lines,
          tripFee: quote.tripFee,
          total: afterPromo - friendOff,
          length: formatMinutes(quote.minutes),
          ...(quote.plan
            ? { plan: { label: quote.plan.label, perVisit: quote.total } }
            : {}),
          ...(savings.length > 0 ? { savings } : {}),
          ...(prepaying && year ? { prepaid: year } : {}),
        },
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
      if (res.ok && body.ok && body.token && body.slot && body.job) {
        trackEvent({
          name: "Job Booked",
          props: { offer: quote.offer.id, plan: quote.plan?.id ?? "once" },
        });
        setBooked(body as Booked);
        setStatus("idle");
        return;
      }
      setStatus("idle");
      const fail = (field: Field, message: string) => {
        setErrors({ [field]: message });
        requestAnimationFrame(() => summaryRef.current?.focus());
      };
      if (res.status === 409) {
        fail("slot", "Sorry, that time was just taken. Please pick another.");
        if (length) await loadSlots(length, zip5);
        return;
      }
      if (body.error === "outside_area")
        return fail("zip", quoteMessages.zone[1]);
      if (body.error === "plan_zone")
        return fail("plan", quoteMessages.plan_zone[1]);
      if (body.error === "gift")
        return fail(
          "gift",
          "We could not find that gift certificate code, or nothing is left on it. Check the code, or leave it blank and show it to us at the job.",
        );
      if (body.error === "too_long")
        return fail(
          "qty",
          "This job is too big for one day online. Please send photos for a price.",
        );
      if (res.status === 400 && body.issues) {
        const next2: Errors = {};
        for (const i of body.issues)
          if (fieldOrder.includes(i.path as Field))
            next2[i.path as Field] ??= i.message;
        setErrors(next2);
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
      setFailMessage(
        res.status === 429
          ? "Too many tries in a short time. Please wait a few minutes."
          : res.status === 503 && body.error === "busy"
            ? "Lots of people are booking right now. Please try again."
            : "Your job could not be booked right now.",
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
    return (
      <BookedPanel
        booked={booked}
        demo={demo}
        headingRef={bookedRef}
        prep={getOffer(input.offer)?.prep}
      />
    );

  const errorList = fieldOrder
    .filter((k) => errors[k])
    .map((k) => [k, errors[k]!] as const);
  const describedBy = (name: Field, hint?: boolean) =>
    [
      errors[name] ? `${fieldId(name)}-error` : "",
      hint ? `${fieldId(name)}-hint` : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  // Seasonal jobs (holiday lights) only on days in their season.
  const days = slotsByDay(
    offer?.season
      ? slots.list.filter((s) => inSeason(offer, s.date))
      : slots.list,
  );
  const season = offer ? seasonText(offer) : null;
  const chosen = slots.list.find((s) => s.id === slotId);
  const m = offer?.measure;
  const zoneNote =
    zip5 && zone === null
      ? quoteMessages.zone[1]
      : zone && tripFees[zone] > 0
        ? `Trip fee for ${zip5}: ${dollars(tripFees[zone])} a visit.`
        : zone
          ? `No trip fee for ${zip5}.`
          : "";

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="grid gap-6">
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
                  <a href={`#${fieldId(k)}`} className="text-red-900 underline">
                    {msg}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {friendRef && referral ? (
        <p className="rounded-lg border-2 border-navy bg-white p-4">
          <strong>Friend referral:</strong> you get {referral.friendPercent}%
          off this job. It comes off your total when you book.
        </p>
      ) : null}

      {neighbor && neighborDiscount > 0 ? (
        <p className="rounded-lg border-2 border-navy bg-white p-4">
          <strong>Neighbor deal:</strong> book a job for the same day as your
          neighbor, in the same ZIP code, and you each get{" "}
          {dollars(neighborDiscount)} off.
        </p>
      ) : null}

      {/* Step 1 */}
      <section aria-labelledby={fieldId("step1")} className={cardClass}>
        <h2 id={fieldId("step1")} className="text-2xl">
          1. What do you need?
        </h2>
        <fieldset
          className="mt-4"
          aria-describedby={
            errors.offer ? `${fieldId("offer")}-error` : undefined
          }
        >
          <legend className="sr-only">Service</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {offers
              // Quiet jobs show only when their link picked them.
              .filter((o) => !o.quiet || o.id === input.offer)
              .map((o, i) => (
                <label
                  key={o.id}
                  className="flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border-2 border-line px-4 py-3 has-checked:border-navy has-checked:bg-off-white"
                >
                  <input
                    id={i === 0 ? fieldId("offer") : undefined}
                    type="radio"
                    name="offer"
                    value={o.id}
                    checked={input.offer === o.id}
                    onChange={() => choose(o)}
                    className="mt-1 size-5 shrink-0 accent-navy"
                  />
                  <span>
                    <span className="block font-semibold">{o.name}</span>
                    <span className="block text-sm text-muted">
                      From {dollars(fromPrice(o))}
                      {o.planOnly ? " a visit" : ""}
                      {o.season ? `. Booked ${seasonText(o)}` : ""}
                    </span>
                  </span>
                </label>
              ))}
          </div>
          <FieldError id={`${fieldId("offer")}-error`} message={errors.offer} />
        </fieldset>
        <p className="mt-4 text-muted">
          Gutter repair, gutter guards or anything else?{" "}
          <Link href="/quote" className="font-semibold underline">
            Send photos for a price
          </Link>
          .
        </p>
      </section>

      {/* Step 2 */}
      {offer && m ? (
        <section aria-labelledby={fieldId("step2")} className={cardClass}>
          <h2 id={fieldId("step2")} className="text-2xl">
            2. Tell us about the job
          </h2>
          <p className="mt-2 text-muted">{offer.blurb}</p>

          <div className="mt-5 grid gap-6">
            {m.kind === "home" ? (
              <>
                <fieldset>
                  <legend className="font-semibold">Stories</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {([1, 2, 3] as const).map((n) => (
                      <label
                        key={n}
                        className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border-2 border-line px-4 has-checked:border-navy has-checked:bg-off-white"
                      >
                        <input
                          type="radio"
                          name="stories"
                          checked={input.stories === n}
                          onChange={() => set({ stories: n })}
                          className="size-5 accent-navy"
                        />
                        {n} {n === 1 ? "story" : "stories"}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor={fieldId("size")} className="font-semibold">
                    Home size in square feet{" "}
                    <span className="font-normal text-steel">(required)</span>
                  </label>
                  <input
                    id={fieldId("size")}
                    inputMode="numeric"
                    maxLength={6}
                    value={input.sqft ?? ""}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "");
                      set({ sqft: v ? Number(v) : undefined });
                    }}
                    aria-invalid={errors.size ? true : undefined}
                    aria-describedby={describedBy("size", true)}
                    className={`${inputClass} max-w-xs`}
                  />
                  <p
                    id={`${fieldId("size")}-hint`}
                    className="mt-1 text-sm text-steel"
                  >
                    The living area. Not sure? Look up your address on Zillow or
                    Redfin, or use your best guess.
                  </p>
                  <FieldError
                    id={`${fieldId("size")}-error`}
                    message={errors.size}
                  />
                </div>
              </>
            ) : m.kind === "choice" ? (
              <fieldset
                aria-describedby={
                  errors.option ? `${fieldId("option")}-error` : undefined
                }
              >
                <legend className="font-semibold">{m.label}</legend>
                <div className="mt-2 grid gap-2">
                  {m.options.map((o, i) => (
                    <label
                      key={o.id}
                      className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-lg border-2 border-line px-4 py-2 has-checked:border-navy has-checked:bg-off-white"
                    >
                      <span className="flex items-center gap-3">
                        <input
                          id={i === 0 ? fieldId("option") : undefined}
                          type="radio"
                          name="option"
                          checked={input.option === o.id}
                          onChange={() => set({ option: o.id })}
                          className="size-5 shrink-0 accent-navy"
                        />
                        {o.label}
                      </span>
                      <span className="font-semibold">{dollars(o.price)}</span>
                    </label>
                  ))}
                </div>
                <FieldError
                  id={`${fieldId("option")}-error`}
                  message={errors.option}
                />
              </fieldset>
            ) : (
              <div>
                <label htmlFor={fieldId("qty")} className="font-semibold">
                  {m.label}
                  {/* "Length of fence (feet)", but not "Windows (windows)". */}
                  {m.kind === "count" &&
                  !m.label.toLowerCase().includes(m.units.toLowerCase())
                    ? ` (${m.units})`
                    : ""}
                </label>
                <Stepper
                  id={fieldId("qty")}
                  value={input.qty ?? m.default}
                  min={m.min}
                  max={m.max}
                  step={m.kind === "count" && m.max > 100 ? 10 : 1}
                  onChange={(n) => set({ qty: n })}
                  describedBy={describedBy("qty", true)}
                  invalid={Boolean(errors.qty)}
                />
                <p
                  id={`${fieldId("qty")}-hint`}
                  className="mt-1 text-sm text-steel"
                >
                  {m.kind === "hours"
                    ? `${dollars(m.rate)} an hour, ${m.min} to ${m.max} hours.`
                    : m.first === m.each
                      ? `${priceText(m.first)} a ${m.unit}, ${m.min} to ${m.max} ${m.units}.`
                      : `${priceText(m.first)} for the first ${m.unit}, ${priceText(m.each)} each after that.`}
                  {m.kind === "count" && m.hint ? ` ${m.hint}` : ""}
                </p>
                <FieldError
                  id={`${fieldId("qty")}-error`}
                  message={errors.qty}
                />
              </div>
            )}

            {offer.extras.length > 0 ? (
              <fieldset>
                <legend className="font-semibold">
                  Add to the job{" "}
                  <span className="font-normal text-steel">(optional)</span>
                </legend>
                <div className="mt-2 grid gap-2">
                  {offer.extras.map((x) => {
                    const n = input.extras?.[x.id] ?? 0;
                    return (
                      <div
                        key={x.id}
                        className="rounded-lg border-2 border-line px-4 py-3 has-checked:border-navy has-checked:bg-off-white"
                      >
                        <label className="flex cursor-pointer items-start justify-between gap-3">
                          <span className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={n > 0}
                              onChange={(e) =>
                                setExtra(
                                  x.id,
                                  e.target.checked ? (x.per?.default ?? 1) : 0,
                                )
                              }
                              className="mt-1 size-5 shrink-0 accent-navy"
                            />
                            <span>
                              {x.label}
                              {x.hint ? (
                                <span className="block text-sm text-muted">
                                  {x.hint}
                                </span>
                              ) : null}
                            </span>
                          </span>
                          <span className="shrink-0 font-semibold">
                            {x.perMeasureUnit && m.kind === "count"
                              ? `+${priceText(x.price)} a ${m.unit}`
                              : x.per
                                ? `${priceText(x.price)} each`
                                : priceText(x.price)}
                          </span>
                        </label>
                        {x.per && n > 0 ? (
                          <div className="mt-3 pl-8">
                            <label
                              htmlFor={fieldId(`extra-${x.id}`)}
                              className="text-sm font-semibold"
                            >
                              How many {x.per.units}?
                            </label>
                            <Stepper
                              id={fieldId(`extra-${x.id}`)}
                              value={n}
                              min={1}
                              max={x.per.max}
                              step={1}
                              onChange={(v) => setExtra(x.id, v)}
                            />
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
                <FieldError
                  id={`${fieldId("extra")}-error`}
                  message={errors.extra}
                />
              </fieldset>
            ) : null}

            {offer.plans && offer.plans.length > 0 ? (
              <fieldset
                aria-describedby={
                  errors.plan ? `${fieldId("plan")}-error` : undefined
                }
              >
                <legend className="font-semibold">How often?</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {[
                    ...(offer.planOnly
                      ? []
                      : [
                          {
                            id: "",
                            label: "One time",
                            factor: 1,
                            everyWeeks: 0,
                          },
                        ]),
                    ...offer.plans,
                  ].map((pl, i) => {
                    const allowed = pl.id === "" || planAllowed(pl, zone);
                    return (
                      <label
                        key={pl.id || "once"}
                        className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-2 border-line px-4 py-2 has-checked:border-navy has-checked:bg-off-white ${allowed ? "" : "opacity-60"}`}
                      >
                        <input
                          id={i === 0 ? fieldId("plan") : undefined}
                          type="radio"
                          name="plan"
                          checked={(input.plan ?? "") === pl.id}
                          disabled={!allowed}
                          onChange={() => set({ plan: pl.id })}
                          className="size-5 shrink-0 accent-navy"
                        />
                        <span>
                          {pl.label}
                          {pl.factor < 1 ? (
                            <span className="block text-sm text-muted">
                              {Math.round((1 - pl.factor) * 100)}% off each
                              visit
                            </span>
                          ) : null}
                          {!allowed ? (
                            <span className="block text-sm text-muted">
                              For homes near Newark only
                            </span>
                          ) : null}
                        </span>
                      </label>
                    );
                  })}
                </div>
                <FieldError
                  id={`${fieldId("plan")}-error`}
                  message={errors.plan}
                />
                {input.plan && year && prepayYear ? (
                  <label className="mt-4 flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={prepay}
                      onChange={(e) => setPrepay(e.target.checked)}
                      className="mt-1 size-5 shrink-0 accent-navy"
                    />
                    <span>
                      Pay for the first year up front and save another{" "}
                      {prepayYear.percent}% on every visit that year:{" "}
                      {year.visits} {year.visits === 1 ? "visit" : "visits"} for{" "}
                      {dollars(year.total)}, paid at the first visit.
                      <span className="block text-sm text-muted">
                        If you stop the plan, we refund the visits you have not
                        had.
                      </span>
                    </span>
                  </label>
                ) : null}
                {input.plan && secondPlan ? (
                  <p className="mt-3 text-sm text-muted">
                    Already have a plan with us at this address? Each plan costs{" "}
                    {secondPlan.percent}% less. It shows in your confirmation.
                  </p>
                ) : null}
              </fieldset>
            ) : null}

            <div>
              <label htmlFor={fieldId("zip")} className="font-semibold">
                ZIP code of the {place}{" "}
                <span className="font-normal text-steel">(required)</span>
              </label>
              <input
                id={fieldId("zip")}
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={10}
                value={zip}
                onChange={(e) => setZip(e.target.value.trim())}
                aria-invalid={errors.zip ? true : undefined}
                aria-describedby={describedBy("zip", true)}
                className={`${inputClass} max-w-xs`}
              />
              <p
                id={`${fieldId("zip")}-hint`}
                className="mt-1 text-sm text-steel"
                aria-live="polite"
              >
                {zoneNote || "For the trip fee. Most of the Bay Area has none."}
              </p>
              <FieldError id={`${fieldId("zip")}-error`} message={errors.zip} />
            </div>
          </div>

          <PriceBox
            quote={quote}
            zipKnown={Boolean(zone)}
            tooLong={tooLong}
            deal={deal}
          />
          {quote && zone && !tooLong ? (
            <SavePrice quote={quote} zip={zip5} demo={demo} />
          ) : null}
        </section>
      ) : null}

      {/* Step 3 */}
      {offer && quote && !tooLong ? (
        <section aria-labelledby={fieldId("step3")} className={cardClass}>
          <h2 id={fieldId("step3")} className="text-2xl">
            3. Pick a day and arrival window
          </h2>
          <p className="mt-2 text-muted">
            We arrive within the two-hour window you pick. The job takes about{" "}
            {formatMinutes(quote.minutes)}.
            {quote.plan
              ? ` Repeat visits come back on the same weekday and window.`
              : ""}
          </p>
          {slots.status === "loading" || slots.status === "idle" ? (
            <p
              id={fieldId("slot")}
              tabIndex={-1}
              className="mt-5 font-semibold"
              role="status"
            >
              Finding open times…
            </p>
          ) : slots.status === "error" ? (
            <div id={fieldId("slot")} tabIndex={-1} className="mt-5">
              <p className="font-semibold text-red-800">
                {slots.message} Please try again, or {verb}{" "}
                <a href={`tel:${business.phone.e164}`} className="underline">
                  {business.phone.display}
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => length && void loadSlots(length, zip5)}
                className="mt-3 inline-flex min-h-12 items-center justify-center rounded-lg bg-navy px-5 py-3 font-semibold text-white hover:bg-navy-soft"
              >
                Try again
              </button>
            </div>
          ) : days.length === 0 ? (
            <p
              id={fieldId("slot")}
              tabIndex={-1}
              className="mt-5 font-semibold"
            >
              {season && offer
                ? `We book ${offer.name.toLowerCase()} for ${season}, and there are no open times in that stretch in the next ${b.maxDaysAhead} days.`
                : `No open times for a job this long in the next ${b.maxDaysAhead} days.`}{" "}
              Please {verb}{" "}
              <a href={`tel:${business.phone.e164}`} className="underline">
                {business.phone.display}
              </a>{" "}
              and we will find a time.
            </p>
          ) : (
            <div className="mt-5 grid gap-5">
              <div>
                <label htmlFor={fieldId("slot")} className="font-semibold">
                  Day
                </label>
                <select
                  id={fieldId("slot")}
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
                      {d.slots.some((s) => s.nearby) ? " · already nearby" : ""}
                    </option>
                  ))}
                </select>
                {days.some((d) => d.slots.some((s) => s.nearby)) ? (
                  <p className="mt-2 text-sm text-steel">
                    Days marked &ldquo;already nearby&rdquo; are days we already
                    have a job in your ZIP code.
                  </p>
                ) : null}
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
          {business.phone.texts ? (
            <p className="mt-4 text-sm text-steel">
              Need it sooner?{" "}
              <a href={sms} className="underline">
                Text us
              </a>{" "}
              and we will fit you in if we can.
            </p>
          ) : null}
        </section>
      ) : null}

      {/* Step 4 */}
      {offer && quote && !tooLong ? (
        <section aria-labelledby={fieldId("step4")} className={cardClass}>
          <h2 id={fieldId("step4")} className="text-2xl">
            4. Where is the {place}, and how do we reach you?
          </h2>
          <p className="mt-2 text-muted">
            We use these to come to the right place and to reach you about the
            job. Nothing else.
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
              optional
              error={errors.email}
              describedBy={describedBy("email", true)}
              hint="For your confirmation and cancel link."
              className="sm:col-span-2"
            />
            <TextField
              id={fieldId("street")}
              name="street"
              label="Street address"
              autoComplete="street-address"
              maxLength={120}
              error={errors.street}
              describedBy={describedBy("street")}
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
                For example: a gate code, where to park, pets in the yard, how
                to get in if you will not be home, or which day your trash is
                picked up.
              </p>
              <FieldError
                id={`${fieldId("notes")}-error`}
                message={errors.notes}
              />
            </div>
            <TextField
              id={fieldId("gift")}
              name="gift"
              label="Gift certificate code"
              autoComplete="off"
              maxLength={20}
              optional
              error={errors.gift}
              describedBy={describedBy("gift", true)}
              hint="Have one? Its code starts with GIFT. We take it off your total when we finish."
            />
          </div>

          {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
          <div
            aria-hidden="true"
            className="absolute -left-[9999px] h-px w-px overflow-hidden"
          >
            <label htmlFor={fieldId("company")}>
              Company (leave this empty)
            </label>
            <input
              id={fieldId("company")}
              name="company"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="mt-6 rounded-lg bg-off-white p-4">
            {chosen ? (
              <p className="text-lg">
                <span className="font-semibold">{quote.offer.name}</span> on{" "}
                {chosen.day}, arrival window {chosen.window}.{" "}
                <span className="font-semibold">
                  {zone ? `Total ${dollars(quote.total)}` : ""}
                </span>
                {quote.plan
                  ? `, then every repeat visit ${dollars(quote.total)}`
                  : ""}
                .
              </p>
            ) : (
              <p className="text-muted">Pick a time above to see it here.</p>
            )}
            <p className="mt-2 text-sm text-muted">
              Nothing to pay now. This is your price as long as the job matches
              what you entered. If it does not, we tell you the new price before
              we start, and you can say no at no charge.
            </p>
          </div>

          {quote?.offer.remindMonths && !quote.plan ? (
            <div className="mt-5 flex items-start gap-3">
              <input
                id={fieldId("remind")}
                name="remind"
                type="checkbox"
                value="yes"
                aria-describedby={`${fieldId("remind")}-hint`}
                className="mt-1 size-6 shrink-0 accent-navy"
              />
              <div>
                <label htmlFor={fieldId("remind")} className="font-semibold">
                  Text me when my {quote.offer.name.toLowerCase()} is due again,
                  in about {inAbout(quote.offer.remindMonths)}.{" "}
                  <span className="font-normal text-steel">(optional)</span>
                </label>
                <p
                  id={`${fieldId("remind")}-hint`}
                  className="mt-1 text-sm text-steel"
                >
                  One text with a link to book, nothing else. We keep only your
                  name, phone number and the job for it.
                </p>
              </div>
            </div>
          ) : null}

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
              about this job.{" "}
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
              : zone
                ? `Book it for ${dollars(quote.total)}`
                : "Book it"}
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
        </section>
      ) : null}
    </form>
  );
}

/** A number box with minus and plus buttons. */
function Stepper({
  id,
  value,
  min,
  max,
  step,
  onChange,
  describedBy,
  invalid,
}: {
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
  describedBy?: string;
  invalid?: boolean;
}) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const button =
    "grid size-12 shrink-0 place-items-center rounded-lg border-2 border-navy text-2xl font-semibold text-navy hover:bg-navy hover:text-white disabled:opacity-40";
  return (
    <div className="mt-2 flex items-center gap-2">
      <button
        type="button"
        aria-label="Less"
        disabled={value <= min}
        onClick={() => onChange(clamp(value - step))}
        className={button}
      >
        −
      </button>
      <input
        id={id}
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value.replace(/\D/g, ""));
          if (Number.isFinite(n)) onChange(Math.min(max, n));
        }}
        onBlur={() => onChange(clamp(value))}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        className="block min-h-12 w-24 rounded-lg border-2 border-line bg-white px-3 py-2 text-center text-base text-navy"
      />
      <button
        type="button"
        aria-label="More"
        disabled={value >= max}
        onClick={() => onChange(clamp(value + step))}
        className={button}
      >
        +
      </button>
    </div>
  );
}

function PriceBox({
  quote,
  zipKnown,
  tooLong,
  deal,
}: {
  quote: JobQuote | null;
  zipKnown: boolean;
  tooLong: boolean;
  deal: { deal: PromoDeal; amount: number } | null;
}) {
  if (!quote)
    return (
      <p
        id="your-price"
        className="mt-6 scroll-mt-24 rounded-lg bg-off-white p-4 text-muted"
        aria-live="polite"
      >
        Your price shows here as soon as the details are filled in.
      </p>
    );
  return (
    <div
      id="your-price"
      className="mt-6 scroll-mt-24 rounded-lg bg-off-white p-4"
      aria-live="polite"
    >
      <h3 className="font-display text-xl">Your price</h3>
      <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
        {quote.lines.map((l) => (
          <div key={l.label} className="contents">
            <dt>{l.label}</dt>
            <dd className="text-right">{dollars(l.amount)}</dd>
          </div>
        ))}
        {zipKnown ? (
          <div className="contents">
            <dt>Trip fee</dt>
            <dd className="text-right">{dollars(quote.tripFee)}</dd>
          </div>
        ) : null}
        {deal ? (
          <div className="contents font-semibold">
            <dt>{promoSavingLabel(deal.deal.headline)}</dt>
            <dd className="text-right">{dollars(-deal.amount)}</dd>
          </div>
        ) : null}
        <div className="contents text-lg font-semibold">
          <dt className="mt-2 border-t border-line pt-2">
            {quote.plan ? (deal ? "First visit" : "Each visit") : "Total"}
            {zipKnown ? "" : " before any trip fee"}
          </dt>
          <dd className="mt-2 border-t border-line pt-2 text-right">
            {dollars(quote.total - (deal?.amount ?? 0))}
          </dd>
        </div>
      </dl>
      {deal && quote.plan ? (
        <p className="mt-1 text-sm">
          Each visit after the first: {dollars(quote.total)}.
        </p>
      ) : null}
      <p className="mt-2 text-sm text-muted">
        {tooLong
          ? "This job is too big for one day online. Please send photos for a price."
          : `About ${formatMinutes(quote.minutes)} of work.`}
      </p>
      <PromiseLine service={quote.offer.service} />
    </div>
  );
}

/** The owner-approved promise, when it covers this service. */
function PromiseLine({ service }: { service?: string }) {
  const promise = service ? workPromise(service) : undefined;
  if (!promise) return null;
  return (
    <p className="mt-2 text-sm">
      <span className="font-semibold">{promise.short}:</span> {promise.detail}
    </p>
  );
}

function BookedPanel({
  booked,
  demo,
  headingRef,
  prep,
}: {
  booked: Booked;
  demo: boolean;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  prep?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [refCopied, setRefCopied] = useState(false);
  const refUrl =
    booked.refCode && referral
      ? `${window.location.origin}/book?ref=${booked.refCode}`
      : "";
  const refText = referral
    ? `I use ${business.name} for my home. Book with my link and you get ${referral.friendPercent}% off your first job: ${refUrl}`
    : "";
  const ics = buildIcs({
    uid: booked.ics.uid,
    start: booked.ics.start,
    end: booked.ics.end,
    now: booked.ics.start,
    summary: `${booked.job.name} with ${business.name}`,
    location: booked.address,
    description: `${business.name} arrives in this window. ${booked.job.name}, ${dollars(booked.job.total)}. Questions: ${business.phone.display}.`,
  });
  const shareUrl = booked.neighbor
    ? `${window.location.origin}/book?neighbor=${booked.neighbor}`
    : "";
  const shareText = `I booked ${business.name} for ${booked.slot.day}. Book a job the same day and we each get ${dollars(neighborDiscount)} off: ${shareUrl}`;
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
        <dt className="font-semibold">Job</dt>
        <dd>
          {booked.job.name} ({booked.job.size}), about {booked.job.length}
        </dd>
        <dt className="font-semibold">When</dt>
        <dd>
          {booked.slot.day}, arrival window {booked.slot.window}
        </dd>
        <dt className="font-semibold">Where</dt>
        <dd>{booked.address}</dd>
        <dt className="font-semibold">Price</dt>
        <dd>
          {dollars(booked.job.total)}
          {booked.job.tripFee
            ? ` (includes a ${dollars(booked.job.tripFee)} trip fee)`
            : ""}
          {booked.job.savings?.map((s) => (
            <span key={s.label} className="block text-base text-steel">
              {s.label}: {dollars(s.amount)} off
            </span>
          ))}
        </dd>
        {booked.job.plan ? (
          <>
            <dt className="font-semibold">Plan</dt>
            <dd>
              {booked.job.plan.label}, {dollars(booked.job.plan.perVisit)} each
              visit, on the same weekday and window
            </dd>
          </>
        ) : null}
        {booked.job.prepaid ? (
          <>
            <dt className="font-semibold">First year</dt>
            <dd>
              {booked.job.prepaid.visits} visits for{" "}
              {dollars(booked.job.prepaid.total)}, paid at the first visit. If
              you stop the plan, we refund the visits you have not had.
            </dd>
          </>
        ) : null}
        {booked.job.gift ? (
          <>
            <dt className="font-semibold">Gift certificate</dt>
            <dd>
              {booked.job.gift.code}: {dollars(booked.job.gift.balance)} left.
              We take it off your total when we finish.
            </dd>
          </>
        ) : null}
      </dl>
      <p className="mt-5">
        Nothing to pay now. We send you photos when we finish.
      </p>
      {prep ? (
        <p className="mt-3">
          <strong>Before we come:</strong> {prep}
        </p>
      ) : null}
      {booked.remindAround ? (
        <p className="mt-3">
          <strong>Reminder:</strong> we will text you around{" "}
          {booked.remindAround}, when your {booked.job.name.toLowerCase()} is
          usually due again.
        </p>
      ) : null}
      <p className="mt-3">
        {booked.emailed
          ? "We emailed these details to you, with a link to cancel."
          : "Please save these details: add the job to your calendar, and keep the cancel link below."}
      </p>
      {demo ? null : (
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`}
            download="booking.ics"
            className="inline-flex min-h-12 items-center rounded-lg bg-navy px-5 font-semibold text-white no-underline hover:bg-navy-soft"
          >
            Add to my calendar
          </a>
          <Link
            href={`/quote/manage#${booked.token}`}
            className="inline-flex min-h-12 items-center rounded-lg border-2 border-navy px-5 font-semibold text-navy no-underline hover:bg-navy hover:text-white"
          >
            {booked.job.plan ? "Cancel or stop my plan" : "Cancel this booking"}
          </Link>
        </div>
      )}
      {shareUrl ? (
        <div className="mt-6 rounded-lg bg-off-white p-4">
          <h3 className="font-display text-xl">
            Save {dollars(neighborDiscount)} with a neighbor
          </h3>
          <p className="mt-2">
            Send this link to a neighbor in your ZIP code. If they book a job
            for {booked.slot.day}, you each get {dollars(neighborDiscount)} off.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href={`sms:?&body=${encodeURIComponent(shareText)}`}
              className="inline-flex min-h-12 items-center rounded-lg bg-navy px-5 font-semibold text-white no-underline hover:bg-navy-soft"
            >
              Text it to a neighbor
            </a>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard
                  ?.writeText(shareUrl)
                  .then(() => setCopied(true))
                  .catch(() => undefined);
              }}
              className="inline-flex min-h-12 items-center rounded-lg border-2 border-navy px-5 font-semibold text-navy hover:bg-navy hover:text-white"
            >
              {copied ? "Link copied" : "Copy the link"}
            </button>
          </div>
        </div>
      ) : null}
      {refUrl && referral ? (
        <div className="mt-6 rounded-lg bg-off-white p-4">
          <h3 className="font-display text-xl">
            Give {referral.friendPercent}%, get {referral.referrerPercent}%
          </h3>
          <p className="mt-2">
            Send your link to a friend. They get {referral.friendPercent}% off
            their first job, and you get {referral.referrerPercent}% off your
            next one for each friend who books.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href={`sms:?&body=${encodeURIComponent(refText)}`}
              className="inline-flex min-h-12 items-center rounded-lg bg-navy px-5 font-semibold text-white no-underline hover:bg-navy-soft"
            >
              Text it to a friend
            </a>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard
                  ?.writeText(refUrl)
                  .then(() => setRefCopied(true))
                  .catch(() => undefined);
              }}
              className="inline-flex min-h-12 items-center rounded-lg border-2 border-navy px-5 font-semibold text-navy hover:bg-navy hover:text-white"
            >
              {refCopied ? "Link copied" : "Copy my link"}
            </button>
          </div>
        </div>
      ) : null}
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
