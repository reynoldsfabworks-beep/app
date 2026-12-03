"use client";

import { useEffect, useId, useState } from "react";

const KEY = "gg-rain-ready-v1";

function load(): Record<string, boolean> {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, boolean>;
  } catch {
    return {};
  }
}

function save(state: Record<string, boolean>) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or storage blocked: ticks just are not remembered.
  }
}

/** Native checkboxes (work without JavaScript); with JavaScript, progress is shown and remembered. */
export function ChecklistItems({ seasonId, items }: { seasonId: string; items: string[] }) {
  const id = useId();
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Read saved ticks after hydration so server and client HTML match.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from browser storage once
    setChecked(load());
  }, []);

  const keyFor = (i: number) => `${seasonId}:${i}`;
  const done = items.filter((_, i) => checked[keyFor(i)]).length;

  return (
    <>
      <ul className="mt-4 grid gap-2">
        {items.map((item, i) => (
          <li key={item}>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md px-2 py-2 hover:bg-off-white">
              <input
                type="checkbox"
                className="mt-1 size-5 shrink-0 accent-navy"
                checked={Boolean(checked[keyFor(i)])}
                onChange={(e) => {
                  const next = { ...checked, [keyFor(i)]: e.target.checked };
                  setChecked(next);
                  save(next);
                }}
              />
              <span className={checked[keyFor(i)] ? "text-steel line-through" : ""}>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center gap-3">
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div className="h-full rounded-full bg-navy transition-[width]" style={{ width: `${(done / items.length) * 100}%` }} />
        </div>
        <p id={id} className="text-sm font-semibold" aria-live="polite">
          {done} of {items.length} done
        </p>
      </div>
    </>
  );
}
