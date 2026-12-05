"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { business } from "@config/business";
import { localParts } from "@/lib/booking";
import { CASH_BACK_UNDER, MAX_GIFT, MIN_GIFT } from "@/lib/giftRules";
import { dollars } from "@/lib/jobPrice";
import { smsHref } from "@/lib/ownerTexts";
import {
  cardClass,
  inputClass,
  navyButton,
  outlineButton,
  ownerApi,
} from "./ownerUi";

type Gift = {
  code: string;
  amount: number;
  balance: number;
  to: string;
  from: string;
  message: string;
  buyerPhone: string;
  uses: { date: string; amount: number }[];
  issued: string;
};

const today = () =>
  localParts(
    Date.now(),
    business.booking?.timeZone ?? "America/Los_Angeles",
  ).date;

const shortDay = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

const giftLink = (code: string) =>
  `${window.location.origin}/gift-certificates/view#${code}`;

/** The text to the buyer with the certificate's link, ready to send. */
const buyerText = (g: Pick<Gift, "code" | "to">) =>
  `Thanks for buying a ${business.name} gift certificate for ${g.to}! Here it is, to print or forward: ${giftLink(g.code)} The code is ${g.code}. It never expires.`;

const money = (n: number) =>
  Number.isInteger(n) ? dollars(n) : `$${n.toFixed(2)}`;

/**
 * Gift certificates on the owner page: issue one after the buyer pays, text
 * them its link, take dollars off after a job, and delete one that was
 * refunded. In `demo` mode nothing is saved.
 */
export function AdminGifts({
  demo = false,
  onSignedOut,
}: {
  demo?: boolean;
  onSignedOut: () => void;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [gifts, setGifts] = useState<Gift[] | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [issued, setIssued] = useState<Gift | null>(null);
  const [find, setFind] = useState("");

  const load = useCallback(async () => {
    if (demo) return setGifts((g) => g ?? []);
    const r = await ownerApi<{ gifts?: Gift[] }>("gifts");
    if (r.status === 401) return onSignedOut();
    if (!r.body.ok || !r.body.gifts) {
      setMessage(
        "Your gift certificates could not be loaded. Try again in a minute.",
      );
      return setGifts((prev) => prev ?? []);
    }
    setGifts(r.body.gifts);
  }, [demo, onSignedOut]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads data once on mount
    void load();
  }, [load]);

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      amount: Number(data.get("amount") ?? 0),
      to: String(data.get("to") ?? ""),
      from: String(data.get("from") ?? ""),
      message: String(data.get("message") ?? ""),
      buyerPhone: String(data.get("buyerPhone") ?? ""),
      paid: data.get("paid") === "yes",
    };
    setError("");
    if (demo) {
      const g: Gift = {
        ...payload,
        code: "GIFT-SAMP-LE23",
        balance: payload.amount,
        uses: [],
        issued: today(),
      };
      setIssued(g);
      setGifts((all) => [g, ...(all ?? [])]);
      setMessage("Preview only: the gift certificate was not saved.");
      form.reset();
      return;
    }
    setBusy(true);
    const r = await ownerApi<{ code?: string }>("addGift", payload);
    setBusy(false);
    if (r.status === 401) return onSignedOut();
    if (!r.body.ok || !r.body.code) {
      setError(
        r.body.message ??
          "The gift certificate could not be saved. Check your connection and try again.",
      );
      return;
    }
    const g: Gift = {
      ...payload,
      code: r.body.code,
      balance: payload.amount,
      uses: [],
      issued: today(),
    };
    setIssued(g);
    setMessage(`Made gift certificate ${g.code} for ${g.to}.`);
    form.reset();
    await load();
  }

  async function use(g: Gift, amount: number, date: string) {
    if (demo) {
      setGifts((all) =>
        (all ?? []).map((x) =>
          x.code === g.code
            ? {
                ...x,
                balance: Math.max(0, x.balance - amount),
                uses: [...x.uses, { date, amount }],
              }
            : x,
        ),
      );
      return setMessage("Preview only: nothing was changed.");
    }
    const r = await ownerApi<{ balance?: number }>("useGift", {
      code: g.code,
      amount,
      date,
    });
    if (r.status === 401) return onSignedOut();
    setMessage(
      r.body.ok
        ? `Took ${money(amount)} off ${g.code}. ${money(r.body.balance ?? 0)} is left.`
        : (r.body.message ?? "That could not be saved. Try again."),
    );
    await load();
  }

  async function remove(g: Gift) {
    if (
      !window.confirm(
        `Delete gift certificate ${g.code} for ${g.to}? Only do this after a refund, or once it is used up. This can't be undone.`,
      )
    )
      return;
    if (demo) {
      setGifts((all) => (all ?? []).filter((x) => x.code !== g.code));
      return setMessage("Preview only: nothing was deleted.");
    }
    const r = await ownerApi("removeGift", { code: g.code });
    if (r.status === 401) return onSignedOut();
    setMessage(
      r.body.ok
        ? `Deleted ${g.code}.`
        : "That gift certificate could not be deleted. Try again.",
    );
    await load();
  }

  const q = find.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const shown = (gifts ?? []).filter(
    (g) =>
      !q ||
      g.code.toLowerCase().replace(/[^a-z0-9]/g, "").includes(q) ||
      g.to.toLowerCase().includes(q) ||
      g.from.toLowerCase().includes(q),
  );
  const outstanding = (gifts ?? []).reduce((sum, g) => sum + g.balance, 0);

  return (
    <div className="grid gap-6">
      <p className="min-h-6 font-semibold" role="status">
        {message}
      </p>

      <form
        onSubmit={add}
        className={cardClass}
        aria-labelledby={id("add-heading")}
      >
        <h2 id={id("add-heading")} className="text-2xl">
          Make a gift certificate
        </h2>
        <p className="mt-2 text-muted">
          Take the buyer&apos;s payment first, any way they like. Then fill this
          in, and text them the link to print or forward. It never expires, and
          there are no fees.
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={id("amount")} className="font-semibold">
              Amount paid ($)
            </label>
            <input
              id={id("amount")}
              name="amount"
              type="number"
              inputMode="numeric"
              min={MIN_GIFT}
              max={MAX_GIFT}
              step={1}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={id("buyerPhone")} className="font-semibold">
              Buyer&apos;s phone
            </label>
            <input
              id={id("buyerPhone")}
              name="buyerPhone"
              type="tel"
              autoComplete="off"
              required
              maxLength={30}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={id("to")} className="font-semibold">
              For (on the certificate)
            </label>
            <input
              id={id("to")}
              name="to"
              autoComplete="off"
              required
              maxLength={60}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={id("from")} className="font-semibold">
              From (on the certificate)
            </label>
            <input
              id={id("from")}
              name="from"
              autoComplete="off"
              required
              maxLength={60}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={id("message")} className="font-semibold">
              Message{" "}
              <span className="font-normal text-steel">(optional)</span>
            </label>
            <input
              id={id("message")}
              name="message"
              autoComplete="off"
              maxLength={200}
              className={inputClass}
            />
          </div>
        </div>
        <label className="mt-5 flex items-start gap-3">
          <input
            type="checkbox"
            name="paid"
            value="yes"
            required
            className="mt-1 size-5 shrink-0 accent-navy"
          />
          <span>The buyer has paid for it.</span>
        </label>
        {error ? (
          <p className="mt-3 font-semibold text-red-800" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={busy} className={`${navyButton} mt-5`}>
          {busy ? "Saving…" : "Make gift certificate"}
        </button>
      </form>

      {issued ? (
        <section
          aria-labelledby={id("issued")}
          className={`${cardClass} border-2 border-navy`}
        >
          <h2 id={id("issued")} className="text-2xl">
            {issued.code} is ready
          </h2>
          <p className="mt-2">
            {money(issued.amount)} for {issued.to}, from {issued.from}. Send
            the buyer the link to print or forward.
          </p>
          <p className="mt-4 flex flex-wrap gap-3">
            <a
              href={smsHref(issued.buyerPhone, buyerText(issued))}
              className={navyButton}
            >
              Text the link to the buyer
            </a>
            <a
              href={`/gift-certificates/view#${issued.code}`}
              target="_blank"
              rel="noopener noreferrer"
              className={outlineButton}
            >
              Open it<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </section>
      ) : null}

      <section aria-labelledby={id("list")} className={cardClass}>
        <h2 id={id("list")} className="text-2xl">
          Gift certificates ({gifts?.length ?? 0})
        </h2>
        {gifts && gifts.length > 0 ? (
          <p className="mt-2 text-muted">
            Still to be used: {money(outstanding)}. When someone uses one, type
            what came off and tap Take off. A balance under ${CASH_BACK_UNDER}{" "}
            is paid in cash if they ask (California law).
          </p>
        ) : null}
        {gifts && gifts.length > 3 ? (
          <div className="mt-4 max-w-sm">
            <label htmlFor={id("find")} className="font-semibold">
              Find by code or name
            </label>
            <input
              id={id("find")}
              value={find}
              onChange={(e) => setFind(e.target.value)}
              autoComplete="off"
              className={inputClass}
            />
          </div>
        ) : null}
        {gifts === null ? (
          <p className="mt-4" role="status">
            Loading…
          </p>
        ) : gifts.length === 0 ? (
          <p className="mt-4">No gift certificates yet.</p>
        ) : (
          <ul className="mt-4 grid gap-4">
            {shown.map((g) => (
              <GiftItem key={g.code} g={g} onUse={use} onRemove={remove} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function GiftItem({
  g,
  onUse,
  onRemove,
}: {
  g: Gift;
  onUse: (g: Gift, amount: number, date: string) => Promise<void>;
  onRemove: (g: Gift) => Promise<void>;
}) {
  const uid = useId();
  const [busy, setBusy] = useState(false);
  return (
    <li className="rounded-lg border-2 border-line p-4">
      <p className="font-display text-lg">
        {g.code}{" "}
        <span className="font-sans text-base font-semibold">
          · {money(g.balance)} left of {money(g.amount)}
        </span>
      </p>
      <p className="mt-1">
        For <span className="font-semibold">{g.to}</span>, from {g.from} ·
        Buyer {g.buyerPhone} · Made {shortDay(g.issued)}
      </p>
      {g.uses.length > 0 ? (
        <p className="mt-1 text-muted">
          Used:{" "}
          {g.uses.map((u) => `${money(u.amount)} on ${shortDay(u.date)}`).join(
            "; ",
          )}
        </p>
      ) : null}
      {g.balance > 0 ? (
        <form
          className="mt-3 flex flex-wrap items-end gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            setBusy(true);
            await onUse(
              g,
              Number(f.get("amount") ?? 0),
              String(f.get("date") ?? ""),
            );
            setBusy(false);
          }}
        >
          <div>
            <label htmlFor={`${uid}-amount`} className="font-semibold">
              Dollars to take off
            </label>
            <input
              id={`${uid}-amount`}
              name="amount"
              type="number"
              inputMode="decimal"
              min={0.01}
              max={g.balance}
              step={0.01}
              required
              defaultValue={g.balance}
              className={`${inputClass} max-w-40`}
            />
          </div>
          <div>
            <label htmlFor={`${uid}-date`} className="font-semibold">
              Day used
            </label>
            <input
              id={`${uid}-date`}
              name="date"
              type="date"
              required
              defaultValue={today()}
              className={`${inputClass} max-w-48`}
            />
          </div>
          <button type="submit" disabled={busy} className={navyButton}>
            Take off<span className="sr-only"> {g.code}</span>
          </button>
        </form>
      ) : null}
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        <a
          href={smsHref(g.buyerPhone, buyerText(g))}
          className="font-semibold underline"
        >
          Text the link to the buyer
        </a>
        <a
          href={`/gift-certificates/view#${g.code}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline"
        >
          Open it<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <button
          type="button"
          onClick={() => void onRemove(g)}
          className="font-semibold text-red-800 underline"
        >
          Delete<span className="sr-only"> {g.code}</span>
        </button>
      </p>
    </li>
  );
}
