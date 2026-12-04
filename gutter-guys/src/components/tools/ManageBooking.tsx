"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { business } from "@config/business";
import { trackEvent } from "@/lib/analytics";

type View =
  | { state: "loading" }
  | {
      state: "booked" | "past";
      day: string;
      window: string;
      price: string;
      service: string;
    }
  | { state: "cancelled" }
  | { state: "error"; message: string };

const verb = business.phone.texts ? "call or text" : "call";

/**
 * Reads the cancel token from the address after "#" (never sent to the
 * server in the URL), then shows the booking and a cancel button.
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
        price: "$200",
        service: "Gutter cleaning (preview sample)",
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

  async function cancel() {
    setBusy(true);
    const next = demo
      ? ({ state: "cancelled" } as const)
      : await post(tokenRef.current, "cancel");
    if (next.state === "cancelled" && !demo)
      trackEvent({ name: "Booking Cancelled", props: {} });
    setBusy(false);
    setConfirming(false);
    setView(next);
  }

  const call = (
    <a href={`tel:${business.phone.e164}`} className="font-semibold underline">
      {business.phone.display}
    </a>
  );

  return (
    <div
      className="rounded-card bg-white p-6 ring-1 ring-line sm:p-8"
      aria-live="polite"
    >
      {view.state === "loading" ? (
        <p>Loading your booking…</p>
      ) : view.state === "error" ? (
        <>
          <h2 ref={headingRef} tabIndex={-1} className="text-2xl">
            We could not open this booking
          </h2>
          <p className="mt-3">
            {view.message} You can also {verb} {call}.
          </p>
        </>
      ) : view.state === "cancelled" ? (
        <>
          <h2 ref={headingRef} tabIndex={-1} className="text-2xl">
            Your booking is cancelled
          </h2>
          <p className="mt-3">
            {demo ? "Preview only: nothing was cancelled. " : ""}
            There is nothing to pay. Want a new time?{" "}
            <Link href="/book" className="font-semibold underline">
              Book again
            </Link>{" "}
            or {verb} {call}.
          </p>
        </>
      ) : (
        <>
          <h2 ref={headingRef} tabIndex={-1} className="text-2xl">
            {view.service}
          </h2>
          <dl className="mt-4 grid gap-2 text-lg sm:grid-cols-[auto_1fr] sm:gap-x-6">
            <dt className="font-semibold">When</dt>
            <dd>
              {view.day}, arrival window {view.window}
            </dd>
            {view.price ? (
              <>
                <dt className="font-semibold">Price</dt>
                <dd>{view.price}</dd>
              </>
            ) : null}
          </dl>
          {view.state === "past" ? (
            <p className="mt-5">
              This booking has started or is over, so it can no longer be
              cancelled online. Please {verb} {call}.
            </p>
          ) : confirming ? (
            <div className="mt-6 rounded-lg border-2 border-red-700 bg-red-50 p-4">
              <p className="font-semibold text-red-900">
                Cancel this booking? This cannot be undone online.
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={cancel}
                  disabled={busy}
                  className="inline-flex min-h-12 items-center rounded-lg bg-red-800 px-5 font-semibold text-white hover:bg-red-900 disabled:opacity-70"
                >
                  {busy ? "Cancelling…" : "Yes, cancel it"}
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
                Cancel this booking
              </button>
              <p className="mt-4">
                To move it to another time, {verb} {call}.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

async function post(token: string, action: "view" | "cancel"): Promise<View> {
  try {
    const res = await fetch("/api/booking/manage", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ token, action }),
    });
    const body = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      status?: "booked" | "past";
      day?: string;
      window?: string;
      price?: string;
      service?: string;
    };
    if (res.ok && body.ok) {
      if (action === "cancel") return { state: "cancelled" };
      return {
        state: body.status === "past" ? "past" : "booked",
        day: body.day ?? "",
        window: body.window ?? "",
        price: body.price ?? "",
        service: body.service ?? "Gutter cleaning",
      };
    }
    if (body.error === "cancelled") return { state: "cancelled" };
    const message =
      body.error === "too_late"
        ? "This booking has already started, so it can no longer be cancelled online."
        : body.error === "not_found" || body.error === "bad_token"
          ? "This booking could not be found. It may have been cancelled or moved."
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
