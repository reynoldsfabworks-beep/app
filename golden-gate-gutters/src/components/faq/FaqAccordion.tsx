"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { FaqItem } from "@/content/faq";
import { ChevronIcon } from "@/components/ui/icons";

type Props = {
  items: FaqItem[];
  /** Heading level for questions, to keep the outline correct where it is used. */
  headingLevel?: 2 | 3;
  /** Open every answer by default (used on /faq). */
  defaultOpen?: boolean;
};

/**
 * Accessible disclosure accordion. Answers are always in the server HTML
 * (toggled with the `hidden` attribute), so crawlers can read them.
 */
export function FaqAccordion({ items, headingLevel = 3, defaultOpen = false }: Props) {
  const uid = useId();
  const [open, setOpen] = useState<Set<string>>(() => new Set(defaultOpen ? items.map((i) => i.id) : []));
  const H = headingLevel === 2 ? "h2" : "h3";

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => {
        const isOpen = open.has(item.id);
        const buttonId = `${uid}-${item.id}-button`;
        const panelId = `${uid}-${item.id}-panel`;
        return (
          <div key={item.id} id={item.id} className="scroll-mt-28">
            <H className="font-sans text-lg normal-case tracking-normal sm:text-xl">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left font-semibold text-navy hover:text-orange-hover"
              >
                <span>{item.question}</span>
                <ChevronIcon className={`size-6 shrink-0 text-orange transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
            </H>
            <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!isOpen} className="pb-6 pr-10">
              {item.answer.map((p) => (
                <p key={p} className="mt-2 text-lg text-navy first:mt-0">
                  {p}
                </p>
              ))}
              {item.link ? (
                <p className="mt-4">
                  <Link href={item.link.href} className="text-navy underline decoration-orange decoration-2 underline-offset-4">
                    {item.link.label}
                  </Link>
                </p>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
