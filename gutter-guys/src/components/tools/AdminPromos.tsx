"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { offers } from "@config/offers";
import {
  PROMO_MAX_DOLLARS,
  PROMO_MAX_PERCENT,
  promoOffText,
  type PromoOff,
} from "@/lib/promoDiscount";
import {
  cardClass,
  inputClass,
  navyButton,
  outlineButton,
  ownerApi,
} from "./ownerUi";

type Place = "banner" | "home" | "both";
type OffKind = "none" | "dollars" | "percent";

type Promo = {
  id: string;
  headline: string;
  body: string;
  link: string;
  starts: string;
  ends: string;
  place: Place;
  off?: PromoOff;
};

type Field =
  | "headline"
  | "body"
  | "link"
  | "starts"
  | "ends"
  | "place"
  | "offKind"
  | "offAmount"
  | "offOffer"
  | "confirm";

const PLACES: [Place, string][] = [
  ["banner", "A bar at the top of every page"],
  ["home", "A card on the home page"],
  ["both", "Both"],
];

const OFF_KINDS: [OffKind, string][] = [
  ["none", "No money off"],
  ["dollars", "Dollars off"],
  ["percent", "Percent off"],
];

const LINKS: [string, string][] = [
  ["book", "The booking page"],
  ["quote", "The quote form"],
  ["call", "Call me"],
  ["none", "No button"],
];

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const today = () => ymd(new Date());
const inDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return ymd(d);
};

const day = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

const linkLabel = (link: string) =>
  LINKS.find(([v]) => v === link)?.[1] ??
  `Booking for ${offers.find((o) => o.id === link)?.name.toLowerCase() ?? "a job"}`;

const status = (p: Promo, now: string) =>
  p.ends < now
    ? `Ended ${day(p.ends)}`
    : p.starts > now
      ? `Starts ${day(p.starts)}`
      : "Showing now";

/**
 * Promotions on the owner page: write a promotion or ad, pick the days it
 * runs and where it shows, see every one, remove one. In `demo` mode
 * nothing is saved.
 */
export function AdminPromos({
  demo = false,
  onSignedOut,
}: {
  demo?: boolean;
  onSignedOut: () => void;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [promos, setPromos] = useState<Promo[] | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<{ field?: Field; text: string } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [offKind, setOffKind] = useState<OffKind>("none");

  const load = useCallback(async () => {
    if (demo) return setPromos((p) => p ?? []);
    const r = await ownerApi<{ promos?: Promo[] }>("promos");
    if (r.status === 401) return onSignedOut();
    if (!r.body.ok || !r.body.promos) {
      setMessage("Your promotions could not be loaded. Try again in a minute.");
      return setPromos((prev) => prev ?? []);
    }
    setPromos(r.body.promos);
  }, [demo, onSignedOut]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads data once on mount
    void load();
  }, [load]);

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const amount = Number(String(data.get("offAmount") ?? "").trim() || "NaN");
    const maxOff =
      offKind === "dollars" ? PROMO_MAX_DOLLARS : PROMO_MAX_PERCENT;
    const offOffer = String(data.get("offOffer") ?? "all");
    const off: PromoOff | undefined =
      offKind === "none"
        ? undefined
        : {
            kind: offKind,
            amount,
            ...(offOffer !== "all" ? { offer: offOffer } : {}),
          };
    const payload = {
      headline: String(data.get("headline") ?? "").trim(),
      body: String(data.get("body") ?? "").trim(),
      link: String(data.get("link") ?? ""),
      starts: String(data.get("starts") ?? ""),
      ends: String(data.get("ends") ?? ""),
      place: String(data.get("place") ?? "") as Place,
      offKind,
      offAmount: offKind === "none" ? 0 : Number.isFinite(amount) ? amount : -1,
      offOffer: offKind === "none" ? "all" : offOffer,
      confirm: data.get("confirm") === "yes",
    };
    // Quick checks here; the server checks everything again.
    const text = `${payload.headline} ${payload.body}`;
    const missing: [Field, boolean, string][] = [
      ["headline", payload.headline.length < 3, "Write a short headline."],
      [
        "headline",
        /review/i.test(text),
        "A promotion can't mention reviews. Offering anything for a review breaks FTC, Google and Yelp rules.",
      ],
      ["starts", !payload.starts, "Pick the day it starts."],
      ["ends", !payload.ends, "Pick the day it ends."],
      [
        "ends",
        Boolean(
          payload.ends && payload.starts && payload.ends < payload.starts,
        ),
        "The end day can't be before the start day.",
      ],
      [
        "offAmount",
        offKind !== "none" &&
          !(Number.isInteger(amount) && amount >= 1 && amount <= maxOff),
        `Enter the ${offKind === "dollars" ? "dollars" : "percent"} off, a whole number from 1 to ${maxOff}.`,
      ],
      [
        "confirm",
        !payload.confirm,
        "Please confirm it is true and that you will honor it for every customer who asks while it runs.",
      ],
    ];
    const first = missing.find(([, bad]) => bad);
    if (first) {
      setError({ field: first[0], text: first[2] });
      form.querySelector<HTMLElement>(`[name="${first[0]}"]`)?.focus();
      return;
    }
    setError(null);
    if (demo) {
      setPromos((all) => [
        { id: `sample-${Date.now()}`, ...payload, ...(off ? { off } : {}) },
        ...(all ?? []),
      ]);
      setMessage(
        "Preview only: the promotion was not saved. On the live site it shows on its start day.",
      );
      form.reset();
      setOffKind("none");
      return;
    }
    setBusy(true);
    const r = await ownerApi<{ field?: Field }>("addPromo", payload);
    setBusy(false);
    if (r.status === 401) return onSignedOut();
    if (r.body.ok) {
      form.reset();
      setOffKind("none");
      setMessage(
        payload.starts <= today()
          ? `Added "${payload.headline}". It is on the site now (reload a page to see it).`
          : `Added "${payload.headline}". It goes up on ${day(payload.starts)}.`,
      );
      return void load();
    }
    if (r.status === 400)
      return setError({
        field: r.body.field,
        text: r.body.message ?? "Please check the promotion and try again.",
      });
    setError({
      text:
        r.status === 409
          ? "The site keeps up to 20 promotions. Remove an old one first."
          : "The promotion could not be saved. Check your connection and try again.",
    });
  }

  async function remove(promo: Promo) {
    if (
      !window.confirm(
        `Take "${promo.headline}" off the site? This can't be undone.`,
      )
    )
      return;
    if (demo) {
      setPromos((all) => (all ?? []).filter((x) => x.id !== promo.id));
      return setMessage("Preview only: nothing was removed.");
    }
    const r = await ownerApi("removePromo", { id: promo.id });
    if (r.status === 401) return onSignedOut();
    setMessage(
      r.body.ok
        ? `Removed "${promo.headline}".`
        : "That promotion could not be removed. Try again.",
    );
    await load();
  }

  const fieldError = (f: Field) =>
    error?.field === f ? (
      <p
        id={id(`${f}-error`)}
        className="mt-1 font-semibold text-red-800"
        role="alert"
      >
        {error.text}
      </p>
    ) : null;
  const errProps = (f: Field) =>
    error?.field === f
      ? { "aria-invalid": true, "aria-describedby": id(`${f}-error`) }
      : {};
  const now = today();

  return (
    <div className="grid gap-6">
      <p className="min-h-6 font-semibold" role="status">
        {message}
      </p>

      <form
        onSubmit={add}
        noValidate
        className={cardClass}
        aria-labelledby={id("add-heading")}
      >
        <h2 id={id("add-heading")} className="text-2xl">
          Add a promotion or ad
        </h2>
        <p className="mt-2 text-muted">
          It shows on your website from the start day to the end day, then comes
          down by itself. Set money off below and the booking page takes it off
          every job booked online while it runs (if two run at once, the bigger
          one). Anything else it promises, like a free add-on, give at the job
          to every customer who books while it runs.
        </p>

        <div className="mt-5">
          <label htmlFor={id("headline")} className="font-semibold">
            Headline
          </label>
          <p id={id("headline-hint")} className="text-sm text-muted">
            For example: $25 off gutter cleaning before Christmas
          </p>
          <input
            id={id("headline")}
            name="headline"
            maxLength={80}
            autoComplete="off"
            className={inputClass}
            aria-describedby={
              error?.field === "headline"
                ? `${id("headline-hint")} ${id("headline-error")}`
                : id("headline-hint")
            }
            aria-invalid={error?.field === "headline" ? true : undefined}
          />
          {fieldError("headline")}
        </div>

        <div className="mt-5">
          <label htmlFor={id("body")} className="font-semibold">
            Details <span className="font-normal text-steel">(optional)</span>
          </label>
          <textarea
            id={id("body")}
            name="body"
            rows={3}
            maxLength={240}
            className={inputClass}
            {...errProps("body")}
          />
          {fieldError("body")}
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={id("starts")} className="font-semibold">
              First day it shows
            </label>
            <input
              id={id("starts")}
              name="starts"
              type="date"
              min={now}
              defaultValue={now}
              className={inputClass}
              {...errProps("starts")}
            />
            {fieldError("starts")}
          </div>
          <div>
            <label htmlFor={id("ends")} className="font-semibold">
              Last day it shows
            </label>
            <input
              id={id("ends")}
              name="ends"
              type="date"
              min={now}
              defaultValue={inDays(14)}
              className={inputClass}
              {...errProps("ends")}
            />
            {fieldError("ends")}
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="font-semibold">Where it shows</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {PLACES.map(([value, label]) => (
              <label
                key={value}
                className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border-2 border-line bg-white px-4"
              >
                <input
                  type="radio"
                  name="place"
                  value={value}
                  defaultChecked={value === "banner"}
                  className="size-5 accent-navy"
                />
                {label}
              </label>
            ))}
          </div>
          {fieldError("place")}
        </fieldset>

        <div className="mt-5">
          <label htmlFor={id("link")} className="font-semibold">
            The button goes to
          </label>
          <select
            id={id("link")}
            name="link"
            defaultValue="book"
            className={inputClass}
            {...errProps("link")}
          >
            {LINKS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
            <optgroup label="Booking for one job">
              {offers.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </optgroup>
          </select>
          {fieldError("link")}
        </div>

        <fieldset className="mt-5" aria-describedby={id("off-hint")}>
          <legend className="font-semibold">
            Money off when they book online
          </legend>
          <p id={id("off-hint")} className="text-sm text-muted">
            Pick No money off for news or an ad. If the headline names an
            amount, enter the same amount here.
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            {OFF_KINDS.map(([value, label]) => (
              <label
                key={value}
                className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border-2 border-line bg-white px-4"
              >
                <input
                  type="radio"
                  name="offKind"
                  value={value}
                  checked={offKind === value}
                  onChange={() => setOffKind(value)}
                  className="size-5 accent-navy"
                />
                {label}
              </label>
            ))}
          </div>
          {offKind !== "none" ? (
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor={id("offAmount")} className="font-semibold">
                  {offKind === "dollars" ? "Dollars off" : "Percent off"}
                </label>
                <p id={id("offAmount-hint")} className="text-sm text-muted">
                  A whole number from 1 to{" "}
                  {offKind === "dollars"
                    ? PROMO_MAX_DOLLARS
                    : PROMO_MAX_PERCENT}
                </p>
                <input
                  id={id("offAmount")}
                  name="offAmount"
                  inputMode="numeric"
                  autoComplete="off"
                  className={inputClass}
                  aria-describedby={
                    error?.field === "offAmount"
                      ? `${id("offAmount-hint")} ${id("offAmount-error")}`
                      : id("offAmount-hint")
                  }
                  aria-invalid={error?.field === "offAmount" ? true : undefined}
                />
                {fieldError("offAmount")}
              </div>
              <div>
                <label htmlFor={id("offOffer")} className="font-semibold">
                  Which jobs
                </label>
                <select
                  id={id("offOffer")}
                  name="offOffer"
                  defaultValue="all"
                  className={inputClass}
                  {...errProps("offOffer")}
                >
                  <option value="all">Every job</option>
                  <optgroup label="One job">
                    {offers.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
                {fieldError("offOffer")}
              </div>
            </div>
          ) : null}
          {fieldError("offKind")}
        </fieldset>

        <label className="mt-5 flex gap-3">
          <input
            type="checkbox"
            name="confirm"
            value="yes"
            className="mt-1 size-6 shrink-0 accent-navy"
            {...errProps("confirm")}
          />
          <span>
            This is true, and I will honor it for every customer who asks while
            it runs.
          </span>
        </label>
        {fieldError("confirm")}

        {error && !error.field ? (
          <p className="mt-3 font-semibold text-red-800" role="alert">
            {error.text}
          </p>
        ) : null}

        <button type="submit" disabled={busy} className={`${navyButton} mt-6`}>
          {busy ? "Adding…" : "Add promotion"}
        </button>
      </form>

      <section aria-labelledby={id("list")} className="grid gap-4">
        <h2 id={id("list")} className="text-2xl">
          Your promotions
          {promos && promos.length > 0 ? ` (${promos.length})` : ""}
        </h2>
        {promos === null ? (
          <p className={cardClass}>Loading…</p>
        ) : promos.length === 0 ? (
          <p className={cardClass}>
            None yet. Nothing shows on the site until you add one.
          </p>
        ) : (
          <ul className="grid gap-4">
            {promos.map((p) => (
              <li key={p.id} className={cardClass}>
                <p className="text-sm font-semibold text-muted">
                  {status(p, now)} ·{" "}
                  {PLACES.find(([v]) => v === p.place)?.[1] ?? p.place}
                </p>
                <p className="mt-1 text-lg font-semibold">{p.headline}</p>
                {p.body ? (
                  <p className="mt-1 whitespace-pre-line">{p.body}</p>
                ) : null}
                {p.off ? (
                  <p className="mt-1 font-semibold">
                    Takes {promoOffText(p.off)} booked online.
                  </p>
                ) : null}
                <p className="mt-2 text-sm text-muted">
                  {day(p.starts)} to {day(p.ends)} · Button:{" "}
                  {linkLabel(p.link).toLowerCase()}
                </p>
                <button
                  type="button"
                  onClick={() => void remove(p)}
                  className={`${outlineButton} mt-4`}
                >
                  Remove
                  <span className="sr-only"> {p.headline}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
