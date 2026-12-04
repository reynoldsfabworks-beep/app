"use client";

import { useEffect, useState } from "react";
import { business } from "@config/business";
import { jobsDoneBy } from "@config/offers";
import { candidateSlots, formatWindow } from "@/lib/booking";

type Slot = { date: string; day: string; window: string };

/** "Saturday, December 5" -> "Sat, Dec 5" */
const shortDay = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

/**
 * "Next open time: Sat, Dec 5, 6:30 to 8:30 am", read from the live calendar
 * after the page loads, for a job of about `minutes`. Shows nothing until it
 * knows, or if the calendar cannot be read. In `demo` mode it uses the
 * booking rules alone.
 */
export function NextOpening({
  minutes = 120,
  demo = false,
  className = "",
}: {
  minutes?: number;
  demo?: boolean;
  className?: string;
}) {
  const [slot, setSlot] = useState<Slot | null>(null);

  useEffect(() => {
    let live = true;
    const b = business.booking;
    if (demo) {
      if (!b) return;
      // The first open window is always within a few days; looking at
      // fewer days keeps this quick on a phone.
      const first = candidateSlots({ ...b, maxDaysAhead: 4 }, Date.now(), {
        workMinutes: minutes,
        doneBy: jobsDoneBy,
      })[0];
      if (!first) return;
      const sample = {
        date: first.date,
        day: "",
        window: formatWindow(first, b.timeZone),
      };
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sample time for the preview, read once after hydration
      setSlot(sample);
      return;
    }
    fetch(`/api/booking/slots?minutes=${minutes}`, {
      headers: { Accept: "application/json" },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { ok?: boolean; slots?: Slot[] } | null) => {
        const first = body?.ok ? body.slots?.[0] : undefined;
        if (live && first) setSlot(first);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [demo, minutes]);

  if (!slot) return null;
  return (
    <p className={`flex items-center gap-2 text-sm font-semibold ${className}`}>
      <span
        aria-hidden="true"
        className="inline-block size-2.5 rounded-full bg-green-600"
      />
      Next open time: {shortDay(slot.date)}, {slot.window}
    </p>
  );
}
