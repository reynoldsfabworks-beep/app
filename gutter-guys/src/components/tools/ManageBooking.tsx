"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { business } from "@config/business";
import { trackEvent } from "@/lib/analytics";
import { dollars } from "@/lib/jobPrice";

type Loaded = {
  /** "none": the first visit is over and only a repeat plan is left. */
  state: "booked" | "past" | "none";
  day: string;
  window: string;
  services: string[];
  job?: { name: string; total: number };
  plan?: { label: string; name: string };
};

type View =
  | { state: "loading" }
  | Loaded
  | { state: "cancelled"; planStopped: boolean; job: boolean }
  | { state: "error"; message: string };

const verb = business.phone.texts ? "call or text" : "call";

/**
 * Reads the cancel token from the address after "#" (never sent to the
 * server in the URL), then shows the booking and a cancel button. For a
 * repeat plan the same button stops the plan.
 */
export function ManageBooking({ demo = false }: { demo?: boolean }) {
  const [view, setView] = useState<View>({ state: "loading" });
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tokenRef = useRef("");

  useEffect(() => {
    const token = decodeURIComponent(window.location.hash.slice(1));
    tokenRef.current = token;
    if (demo) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after hydration
      setView({
        state: "booked",
        day: "Thursday, December 10",
        window: "8 to 10 am",
        services: ["Gutter cleaning (preview sample)"],
        job: { name: "Gutter cleaning (preview sample)", total: 260 },
        plan: {
          label: "Twice a year, spring and fall",
          name: "Gutter cleaning",
        },
      });
      return;
    }
    if (!token) {
      setView({
        state: "error",
        message:
          "This link is missing its booking code. Please use the full link from your confirmation.",
      });
      return;
    }
    void post(token, "view").then(setView);
  }, [demo]);

  useEffect(() => {
    if (view.state !== "loading") headingRef.current?.focus();
  }, [view.state]);

  async function cancel(job: boolean, plan: boolean) {
    setBusy(true);
    const next: View = demo
      ? { state: "cancelled", planStopped: plan, job }
      : await post(tokenRef.current, "cancel", job);
    if (next.state === "cancelled" && !demo)
      trackEvent({ name: "Quote Visit Cancelled", props: {} });
    setBusy(false);
    setConfirming(false);
    setView(next);
  }

  const call = (
    <a href={`tel:${business.phone.e164}`} className="font-semibold underline">
      {business.phone.display}
    </a>
  );

  if (view.state === "loading")
    return (
      <div className="rounded-card bg-white p-6 ring-1 ring-line sm:p-8">
        <p>Loading your booking…</p>
      </div>
    );

  if (view.state === "error")
    return (
      <div className="rounded-card bg-white p-6 ring-1 ring-line sm:p-8">
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl">
          We could not open this booking
        </h2>
        <p className="mt-3">
          {view.message} You can also {verb} {call}.
        </p>
      </div>
    );

  if (view.state === "cancelled")
    return (
      <div
        className="rounded-card bg-white p-6 ring-1 ring-line sm:p-8"
        aria-live="polite"
      >
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl">
          {view.planStopped
            ? "Your plan is stopped"
            : "Your booking is cancelled"}
        </h2>
        <p className="mt-3">
          {demo ? "Preview only: nothing was cancelled. " : ""}
          Want a new time?{" "}
          <Link
            href={view.job ? "/book" : "/quote"}
            className="font-semibold underline"
          >
            Book again
          </Link>{" "}
          or {verb} {call}.
        </p>
      </div>
    );

  const isJob = Boolean(view.job);
  const what = view.job ? view.job.name : "Free quote visit";
  const canCancel = view.state === "booked";
  const action = canCancel
    ? view.plan
      ? "Cancel this visit and stop my plan"
      : `Cancel this ${isJob ? "booking" : "visit"}`
    : view.plan
      ? "Stop my plan"
      : "";

  return (
    <div
      className="rounded-card bg-white p-6 ring-1 ring-line sm:p-8"
      aria-live="polite"
    >
      <h2 ref={headingRef} tabIndex={-1} className="text-2xl">
        {view.state === "none" ? "Your repeat plan" : `Your booking: ${what}`}
      </h2>
      <dl className="mt-4 grid gap-2 text-lg sm:grid-cols-[auto_1fr] sm:gap-x-6">
        {view.state !== "none" ? (
          <>
            {isJob ? null : (
              <>
                <dt className="font-semibold">For</dt>
                <dd>{view.services.join(", ")}</dd>
              </>
            )}
            <dt className="font-semibold">When</dt>
            <dd>
              {view.day}, arrival window {view.window}
            </dd>
            {view.job ? (
              <>
                <dt className="font-semibold">Price</dt>
                <dd>{dollars(view.job.total)}</dd>
              </>
            ) : null}
          </>
        ) : null}
        {view.plan ? (
          <>
            <dt className="font-semibold">Plan</dt>
            <dd>
              {view.plan.name}, {view.plan.label.toLowerCase()}
            </dd>
          </>
        ) : null}
      </dl>
      {!action ? (
        <p className="mt-5">
          This visit has started or is over, so it can no longer be cancelled
          online. Please {verb} {call}.
        </p>
      ) : confirming ? (
        <div className="mt-6 rounded-lg border-2 border-red-700 bg-red-50 p-4">
          <p className="font-semibold text-red-900">
            {action}? This cannot be undone online.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => cancel(isJob, Boolean(view.plan))}
              disabled={busy}
              className="inline-flex min-h-12 items-center rounded-lg bg-red-800 px-5 font-semibold text-white hover:bg-red-900 disabled:opacity-70"
            >
              {busy ? "Working…" : "Yes, go ahead"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="inline-flex min-h-12 items-center rounded-lg border-2 border-navy px-5 font-semibold text-navy hover:bg-navy hover:text-white"
            >
              No, keep it
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex min-h-12 items-center rounded-lg border-2 border-navy px-5 font-semibold text-navy hover:bg-navy hover:text-white"
          >
            {action}
          </button>
          <p className="mt-4">
            To move it to another time, {verb} {call}.
          </p>
        </div>
      )}
    </div>
  );
}

async function post(
  token: string,
  action: "view" | "cancel",
  job = false,
): Promise<View> {
  try {
    const res = await fetch("/api/booking/manage", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ token, action }),
    });
    const body = (await res.json().catch(() => ({}))) as Partial<Loaded> & {
      ok?: boolean;
      error?: string;
      status?: Loaded["state"];
      planStopped?: boolean;
    };
    if (res.ok && body.ok) {
      if (action === "cancel")
        return {
          state: "cancelled",
          planStopped: Boolean(body.planStopped),
          job,
        };
      return {
        state: body.status ?? "booked",
        day: body.day ?? "",
        window: body.window ?? "",
        services: body.services ?? [],
        ...(body.job ? { job: body.job } : {}),
        ...(body.plan ? { plan: body.plan } : {}),
      };
    }
    const message =
      body.error === "too_late"
        ? "This visit has already started, so it can no longer be cancelled online."
        : body.error === "not_found" || body.error === "bad_token"
          ? "This booking is not on our calendar. It may have been cancelled or moved."
          : res.status === 429
            ? "Too many tries in a short time. Please wait a few minutes."
            : "Your booking could not be loaded right now.";
    return { state: "error", message };
  } catch {
    return {
      state: "error",
      message: "Please check your connection and try again.",
    };
  }
}
