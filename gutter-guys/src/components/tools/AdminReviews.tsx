"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { REVIEW_SOURCES } from "@/lib/reviewSources";
import {
  cardClass,
  inputClass,
  navyButton,
  outlineButton,
  ownerApi,
} from "./ownerUi";

type Review = {
  id: string;
  author: string;
  city?: string;
  rating: number;
  body: string;
  date: string;
  source?: string;
};

type Field =
  | "author"
  | "city"
  | "rating"
  | "body"
  | "date"
  | "source"
  | "confirm";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const month = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

/**
 * Reviews on the owner page: add a real customer's review, see every review
 * on the site, remove one. A review shows on the home page right after it is
 * added. In `demo` mode nothing is saved.
 */
export function AdminReviews({
  demo = false,
  onSignedOut,
}: {
  demo?: boolean;
  onSignedOut: () => void;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<{ field?: Field; text: string } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (demo) return setReviews((r) => r ?? []);
    const r = await ownerApi<{ reviews?: Review[] }>("reviews");
    if (r.status === 401) return onSignedOut();
    if (!r.body.ok || !r.body.reviews) {
      setMessage("Your reviews could not be loaded. Try again in a minute.");
      return setReviews((prev) => prev ?? []);
    }
    setReviews(r.body.reviews);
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
      author: String(data.get("author") ?? ""),
      city: String(data.get("city") ?? ""),
      rating: Number(data.get("rating") ?? 0),
      body: String(data.get("body") ?? ""),
      date: String(data.get("date") ?? ""),
      source: String(data.get("source") ?? ""),
      confirm: data.get("confirm") === "yes",
    };
    // Quick checks here; the server checks everything again.
    const missing: [Field, boolean, string][] = [
      ["author", !payload.author.trim(), "Add the customer's name."],
      ["body", payload.body.trim().length < 5, "Paste or type the review."],
      ["date", !payload.date, "Pick the date the review was written."],
      ["source", !payload.source, "Pick where the review came from."],
      [
        "confirm",
        !payload.confirm,
        "Please confirm this is a real customer's review and that they agreed to have it shown.",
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
      setReviews((all) => [
        { id: `sample-${Date.now()}`, ...payload },
        ...(all ?? []),
      ]);
      setMessage(
        "Preview only: the review was not saved. On the live site it shows on the home page right away.",
      );
      form.reset();
      return;
    }
    setBusy(true);
    const r = await ownerApi<{ field?: Field }>("addReview", payload);
    setBusy(false);
    if (r.status === 401) return onSignedOut();
    if (r.body.ok) {
      form.reset();
      setMessage(
        `Added ${payload.author}'s review. It is on the home page now (reload the page to see it).`,
      );
      return void load();
    }
    if (r.status === 400)
      return setError({
        field: r.body.field,
        text: r.body.message ?? "Please check the review and try again.",
      });
    setError({
      text:
        r.status === 409
          ? "The site holds up to 200 reviews. Remove an old one first."
          : "The review could not be saved. Check your connection and try again.",
    });
  }

  async function remove(review: Review) {
    if (
      !window.confirm(
        `Remove ${review.author}'s review from the site? This can't be undone.`,
      )
    )
      return;
    if (demo) {
      setReviews((all) => (all ?? []).filter((x) => x.id !== review.id));
      return setMessage("Preview only: nothing was removed.");
    }
    const r = await ownerApi("removeReview", { id: review.id });
    if (r.status === 401) return onSignedOut();
    setMessage(
      r.body.ok
        ? `Removed ${review.author}'s review.`
        : "That review could not be removed. Try again.",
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
          Add a review
        </h2>
        <p className="mt-2 text-muted">
          Copy a real customer&apos;s review exactly as they wrote it, from
          Google, Yelp, a text or an email. Ask them first if it is okay to put
          it on your website, and use their name the way they want it shown (for
          example &quot;Maria G.&quot;).
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={id("author")} className="font-semibold">
              Customer&apos;s name
            </label>
            <input
              id={id("author")}
              name="author"
              maxLength={60}
              autoComplete="off"
              className={inputClass}
              {...errProps("author")}
            />
            {fieldError("author")}
          </div>
          <div>
            <label htmlFor={id("city")} className="font-semibold">
              City <span className="font-normal text-steel">(optional)</span>
            </label>
            <input
              id={id("city")}
              name="city"
              maxLength={40}
              autoComplete="off"
              className={inputClass}
              {...errProps("city")}
            />
            {fieldError("city")}
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="font-semibold">Stars</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {[5, 4, 3, 2, 1].map((n) => (
              <label
                key={n}
                className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border-2 border-line bg-white px-4"
              >
                <input
                  type="radio"
                  name="rating"
                  value={n}
                  defaultChecked={n === 5}
                  className="size-5 accent-navy"
                />
                {n} {n === 1 ? "star" : "stars"}
              </label>
            ))}
          </div>
          {fieldError("rating")}
        </fieldset>

        <div className="mt-5">
          <label htmlFor={id("body")} className="font-semibold">
            The review
          </label>
          <textarea
            id={id("body")}
            name="body"
            rows={5}
            maxLength={1500}
            className={inputClass}
            {...errProps("body")}
          />
          {fieldError("body")}
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={id("date")} className="font-semibold">
              Date they wrote it
            </label>
            <input
              id={id("date")}
              name="date"
              type="date"
              max={today()}
              defaultValue={today()}
              className={inputClass}
              {...errProps("date")}
            />
            {fieldError("date")}
          </div>
          <div>
            <label htmlFor={id("source")} className="font-semibold">
              Where it came from
            </label>
            <select
              id={id("source")}
              name="source"
              defaultValue=""
              className={inputClass}
              {...errProps("source")}
            >
              <option value="" disabled>
                Choose one
              </option>
              {REVIEW_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {fieldError("source")}
          </div>
        </div>

        <label className="mt-5 flex gap-3">
          <input
            type="checkbox"
            name="confirm"
            value="yes"
            className="mt-1 size-6 shrink-0 accent-navy"
            {...errProps("confirm")}
          />
          <span>
            This is a real review from a real customer, copied as they wrote it,
            and they agreed to have it shown on my website.
          </span>
        </label>
        {fieldError("confirm")}

        {error && !error.field ? (
          <p className="mt-3 font-semibold text-red-800" role="alert">
            {error.text}
          </p>
        ) : null}

        <button type="submit" disabled={busy} className={`${navyButton} mt-6`}>
          {busy ? "Adding…" : "Add review"}
        </button>
      </form>

      <section aria-labelledby={id("list")} className="grid gap-4">
        <h2 id={id("list")} className="text-2xl">
          Reviews on your site
          {reviews && reviews.length > 0 ? ` (${reviews.length})` : ""}
        </h2>
        {reviews === null ? (
          <p className={cardClass}>Loading…</p>
        ) : reviews.length === 0 ? (
          <p className={cardClass}>
            No reviews yet. The home page hides the reviews section until you
            add one.
          </p>
        ) : (
          <ul className="grid gap-4">
            {reviews.map((r) => (
              <li key={r.id} className={cardClass}>
                <p className="font-semibold">
                  {r.rating} out of 5 stars · {r.author}
                  {r.city ? `, ${r.city}` : ""}
                </p>
                <p className="mt-2 whitespace-pre-line">{r.body}</p>
                <p className="mt-2 text-sm text-muted">
                  {month(r.date)}
                  {r.source ? ` · ${r.source}` : ""}
                </p>
                <button
                  type="button"
                  onClick={() => void remove(r)}
                  className={`${outlineButton} mt-4`}
                >
                  Remove
                  <span className="sr-only"> {r.author}&apos;s review</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
