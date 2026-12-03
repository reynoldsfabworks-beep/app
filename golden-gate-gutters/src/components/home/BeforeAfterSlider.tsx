"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";

type Pair = { before: string; after: string; beforeAlt: string; afterAlt: string; caption?: string };

/**
 * Before/after comparison. The handle is a native range input, so it works
 * with mouse, touch and keyboard (arrow keys, Home, End, Page Up/Down).
 * Only rendered when real photos are configured (see site.ts).
 */
export function BeforeAfterSlider({ pair }: { pair: Pair }) {
  const id = useId();
  const [pos, setPos] = useState(50);
  const frame = useRef<HTMLDivElement>(null);

  const setFromPointer = (clientX: number) => {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(100, Math.max(0, Math.round(pct))));
  };

  return (
    <figure>
      <div
        ref={frame}
        className="relative aspect-[4/3] touch-pan-y select-none overflow-hidden rounded-card bg-cream-deep"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) setFromPointer(e.clientX);
        }}
      >
        <Image src={pair.after} alt={pair.afterAlt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={pair.before} alt={pair.beforeAlt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-cream" style={{ left: `${pos}%` }} aria-hidden="true">
          <span className="absolute left-1/2 top-1/2 size-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-cream bg-navy" />
        </div>
        <span className="absolute left-3 top-3 rounded bg-navy px-2 py-1 text-sm text-cream">Before</span>
        <span className="absolute right-3 top-3 rounded bg-navy px-2 py-1 text-sm text-cream">After</span>
      </div>
      <label htmlFor={id} className="mt-4 block text-navy">
        Drag to compare before and after
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-valuetext={`${pos}% before, ${100 - pos}% after`}
        className="mt-2 w-full accent-[#cf3f13]"
      />
      {pair.caption ? <figcaption className="mt-2 text-muted">{pair.caption}</figcaption> : null}
    </figure>
  );
}
