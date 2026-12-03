import type { FaqItem } from "@/content/faq";

/**
 * FAQ accordion built on native <details>: every answer is in the HTML
 * (readable by crawlers and assistants), and it works without JavaScript.
 */
export function FaqList({ items, headingLevel = 3 }: { items: FaqItem[]; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="grid gap-3">
      {items.map((f) => (
        <details key={f.id} id={`faq-${f.id}`} className="faq-item group rounded-card border border-line bg-white">
          <summary className="flex min-h-14 items-center justify-between gap-4 px-5 py-4">
            <H className="font-display text-lg leading-snug text-navy sm:text-xl">{f.question}</H>
            <span
              aria-hidden="true"
              className="faq-toggle grid size-8 shrink-0 place-items-center rounded-full bg-sky font-display text-xl text-navy"
            >
              +
            </span>
          </summary>
          <div className="grid gap-3 px-5 pb-5 text-lg">
            {f.answer.map((a) => (
              <p key={a}>{a}</p>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
