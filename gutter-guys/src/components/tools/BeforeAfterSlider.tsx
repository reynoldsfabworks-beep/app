"use client";

import Image from "next/image";
import { useId, useRef, useState, type ReactNode } from "react";
import type { BeforeAfter } from "@config/photos";

/** Clearly marked stand-in panel used until real photos are added (never shown in production). */
function PlaceholderPanel({ label, tone }: { label: string; tone: "before" | "after" }) {
  return (
    <div
      className={`absolute inset-0 grid place-items-center p-6 text-center ${
        tone === "before" ? "bg-[repeating-linear-gradient(135deg,#d7dbe0_0_14px,#c9ced5_14px_28px)]" : "bg-off-white"
      }`}
    >
      <span className="rounded-md border-2 border-dashed border-navy bg-white px-4 py-2 font-semibold text-navy">
        Placeholder: {label}
      </span>
    </div>
  );
}

/**
 * Before/after comparison. The handle is a native range input, so it works
 * with mouse, touch and keyboard. Without JavaScript it shows a fixed 50/50 split.
 */
export function BeforeAfterSlider({ pair }: { pair: BeforeAfter | null }) {
  const id = useId();
  const [pos, setPos] = useState(50);
  const frame = useRef<HTMLDivElement>(null);

  const setFromPointer = (clientX: number) => {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect) return;
    setPos(Math.min(100, Math.max(0, Math.round(((clientX - rect.left) / rect.width) * 100))));
  };

  let after: ReactNode;
  let before: ReactNode;
  if (pair) {
    const sizes = "(min-width: 1024px) 640px, 100vw";
    after = <Image src={pair.after.src} alt={pair.after.alt} fill sizes={sizes} className="object-cover" />;
    before = <Image src={pair.before.src} alt={pair.before.alt} fill sizes={sizes} className="object-cover" />;
  } else {
    after = <PlaceholderPanel label="after photo" tone="after" />;
    before = <PlaceholderPanel label="before photo" tone="before" />;
  }

  return (
    <figure>
      <div
        ref={frame}
        className="relative aspect-[4/3] touch-pan-y overflow-hidden rounded-card bg-off-white select-none ring-1 ring-line"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) setFromPointer(e.clientX);
        }}
      >
        {after}
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          {before}
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-navy" style={{ left: `${pos}%` }} aria-hidden="true">
          <span className="absolute top-1/2 left-1/2 size-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-navy bg-sky" />
        </div>
        <span className="absolute top-3 left-3 rounded bg-navy px-2 py-1 text-sm font-semibold text-white">Before</span>
        <span className="absolute top-3 right-3 rounded bg-navy px-2 py-1 text-sm font-semibold text-white">After</span>
      </div>
      <label htmlFor={id} className="mt-4 block font-semibold">
        Slide to compare before and after
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-valuetext={`${pos}% before, ${100 - pos}% after`}
        className="mt-2 w-full accent-navy"
      />
      <figcaption className="mt-2 text-muted">
        {pair?.caption ?? "Example layout only. Real before and after photos will replace these placeholders."}
      </figcaption>
    </figure>
  );
}
