"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { business } from "@config/business";
import { Logo } from "@/components/brand/Logo";
import { CASH_BACK_UNDER, normalizeGiftCode } from "@/lib/giftRules";

type Gift = {
  code: string;
  amount: number;
  balance: number;
  to: string;
  from: string;
  message: string;
};

type State =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error"; message: string }
  | { status: "ready"; gift: Gift };

const money = (n: number) =>
  Number.isInteger(n) ? `$${n.toLocaleString("en-US")}` : `$${n.toFixed(2)}`;

const SAMPLE: Gift = {
  code: "GIFT-SAMP-LE23",
  amount: 150,
  balance: 150,
  to: "Mom and Dad",
  from: "Sam",
  message: "Happy holidays! No more ladders.",
};

/**
 * One gift certificate, from the code in the link (#GIFT-XXXX-XXXX), ready
 * to print or forward. The code stays in the part of the link after #,
 * which browsers never send to the server, and is looked up with a POST.
 */
export function GiftCertificateView({
  demo = false,
  online,
  host,
}: {
  demo?: boolean;
  /** Customers can book jobs online. */
  online: boolean;
  /**
   * The site's address, e.g. "thegutter-guys.com". Passed in from the
   * server: the setting it comes from is not available in the browser.
   */
  host: string;
}) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const code = normalizeGiftCode(
      decodeURIComponent(window.location.hash.slice(1)),
    );
    let live = true;
    void (async () => {
      if (demo) return setState({ status: "ready", gift: SAMPLE });
      if (!code) return setState({ status: "missing" });
      try {
        const res = await fetch("/api/gift", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ code }),
        });
        const body = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          gift?: Gift;
        };
        if (!live) return;
        if (res.ok && body.ok && body.gift)
          return setState({ status: "ready", gift: body.gift });
        setState(
          res.status === 404
            ? { status: "missing" }
            : {
                status: "error",
                message:
                  res.status === 429
                    ? "Too many tries in a short time. Please wait a few minutes."
                    : "The gift certificate could not be loaded right now.",
              },
        );
      } catch {
        if (live)
          setState({
            status: "error",
            message:
              "The gift certificate could not be loaded. Please check your connection.",
          });
      }
    })();
    return () => {
      live = false;
    };
  }, [demo]);

  const ask = business.phone.texts ? "call or text" : "call";

  if (state.status === "loading")
    return (
      <p role="status" className="text-lg font-semibold">
        Loading your gift certificate…
      </p>
    );

  if (state.status !== "ready")
    return (
      <div className="max-w-2xl">
        <h2 className="text-2xl">
          {state.status === "missing"
            ? "We could not find that gift certificate"
            : "Something went wrong"}
        </h2>
        <p className="mt-3 text-lg">
          {state.status === "error"
            ? state.message
            : "Check that you opened the whole link."}{" "}
          Or {ask}{" "}
          <a
            href={`tel:${business.phone.e164}`}
            className="font-semibold underline"
          >
            {business.phone.display}
          </a>{" "}
          with the name on it, and we will look it up.
        </p>
      </div>
    );

  const g = state.gift;
  const used = g.balance < g.amount;
  return (
    <div className="grid gap-6">
      {demo ? (
        <p className="print-hidden rounded-lg border-2 border-dashed border-steel bg-white p-4">
          <strong>Preview only.</strong> This is a sample. Real gift
          certificates come from the owner page.
        </p>
      ) : null}
      <article
        aria-labelledby="gift-heading"
        className="mx-auto w-full max-w-2xl rounded-card border-4 border-double border-navy bg-white p-6 text-navy sm:p-10"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Logo tone="light" />
          <p className="font-semibold tracking-[0.14em] uppercase">
            Gift certificate
          </p>
        </div>
        <h2
          id="gift-heading"
          className="mt-8 font-display text-6xl leading-none"
        >
          {money(used ? g.balance : g.amount)}
          {used ? (
            <span className="mt-2 block font-sans text-lg font-semibold">
              left of {money(g.amount)}
            </span>
          ) : null}
        </h2>
        <dl className="mt-6 grid gap-x-6 gap-y-2 text-lg sm:grid-cols-[auto_1fr]">
          <dt className="font-semibold">For</dt>
          <dd>{g.to}</dd>
          <dt className="font-semibold">From</dt>
          <dd>{g.from}</dd>
          {g.message ? (
            <>
              <dt className="font-semibold">Message</dt>
              <dd>{g.message}</dd>
            </>
          ) : null}
          <dt className="font-semibold">Code</dt>
          <dd className="font-display text-2xl tracking-wider">{g.code}</dd>
        </dl>
        <p className="mt-6">
          Good for any job {business.name} does: gutters, windows, washing and
          more. To use it,{" "}
          {online
            ? `book at ${host}/book and enter the code, or ${ask} ${business.phone.display}.`
            : `${ask} ${business.phone.display} and give us the code.`}
        </p>
        <p className="mt-3 text-sm text-muted">
          Never expires. No fees. What is left stays on it for next time, and a
          balance under ${CASH_BACK_UNDER} is paid in cash if you ask.
        </p>
      </article>
      <p className="print-hidden flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-navy px-5 py-2 font-semibold text-white hover:bg-navy-soft"
        >
          Print it
        </button>
        {online ? (
          <Link
            href="/book"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border-2 border-navy px-5 py-2 font-semibold text-navy no-underline hover:bg-navy hover:text-white"
          >
            Book a job with it
          </Link>
        ) : null}
      </p>
    </div>
  );
}
