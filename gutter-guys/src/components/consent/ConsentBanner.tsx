"use client";

import {
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { withoutQuery } from "@/lib/analytics";
import {
  onOpenConsentSettings,
  readConsent,
  saveConsent,
  subscribeConsent,
} from "@/lib/consent";

/** "ssr" while prerendering and until the browser's stored choice has been read. */
const getServerSnapshot = () => "ssr" as const;

/**
 * Asks before loading analytics. Vercel Web Analytics and Speed Insights set
 * no cookies, but they only load after the visitor says yes. The panel sits
 * above the mobile call bar and never blocks the page.
 */
export function ConsentBanner({ analytics }: { analytics: boolean }) {
  const state = useSyncExternalStore(
    subscribeConsent,
    readConsent,
    getServerSnapshot,
  );
  const [reopened, setReopened] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const id = useId();

  useEffect(() => onOpenConsentSettings(() => setReopened(true)), []);
  useEffect(() => {
    if (reopened) headingRef.current?.focus();
  }, [reopened]);

  const choose = (choice: "granted" | "denied") => {
    saveConsent(choice);
    setReopened(false);
  };

  const showPanel = state !== "ssr" && (state === "unset" || reopened);
  const current =
    state === "granted"
      ? " Right now you allow it."
      : state === "denied" || state === "gpc"
        ? " Right now you do not allow it."
        : "";

  return (
    <>
      {analytics && state === "granted" ? (
        <Suspense fallback={null}>
          <Analytics beforeSend={withoutQuery} />
          <SpeedInsights beforeSend={withoutQuery} />
        </Suspense>
      ) : null}
      {showPanel ? (
        <section
          aria-labelledby={`${id}-title`}
          className="surface-dark fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-xl rounded-card bg-navy-deep p-4 text-white sm:p-5 shadow-2xl ring-1 ring-white/15 md:bottom-4"
        >
          <h2
            id={`${id}-title`}
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-lg"
          >
            Can we count your visit?
          </h2>
          <p className="mt-2 text-sm text-steel-light sm:text-base">
            We would like to use Vercel Web Analytics to see which pages help
            people. No cookies, no tracking across sites, and it never sees what
            you type.{current}{" "}
            <Link
              href="/cookies"
              className="font-semibold text-white underline"
            >
              Read the cookie policy
            </Link>
          </p>
          <div className="mt-3 flex flex-wrap gap-3 sm:mt-4">
            <button
              type="button"
              onClick={() => choose("granted")}
              className="inline-flex min-h-11 items-center rounded-lg bg-sky px-4 font-semibold text-navy hover:bg-sky-deep"
            >
              Allow analytics
            </button>
            <button
              type="button"
              onClick={() => choose("denied")}
              className="inline-flex min-h-11 items-center rounded-lg border-2 border-white/70 px-4 font-semibold text-white hover:border-sky hover:text-sky"
            >
              Don&rsquo;t allow
            </button>
          </div>
        </section>
      ) : null}
    </>
  );
}
