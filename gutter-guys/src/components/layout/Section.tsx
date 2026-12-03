import type { ReactNode } from "react";

type Tone = "white" | "off-white" | "dark";

const tones: Record<Tone, string> = {
  white: "bg-white text-navy",
  "off-white": "bg-off-white text-navy",
  dark: "surface-dark bg-navy text-white",
};

type SectionProps = {
  id: string;
  heading: string;
  /** Short line under the heading. */
  intro?: ReactNode;
  tone?: Tone;
  children: ReactNode;
  className?: string;
};

/** A page section with a question-style H2, labelled for assistive tech. */
export function Section({ id, heading, intro, tone = "white", children, className = "" }: SectionProps) {
  const introColor = tone === "dark" ? "text-steel-light" : tone === "off-white" ? "text-muted" : "text-steel";
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`${tones[tone]} ${className}`}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <h2 id={`${id}-heading`} className="max-w-3xl text-3xl sm:text-4xl">
          {heading}
        </h2>
        {intro ? <div className={`mt-4 max-w-2xl text-lg ${introColor}`}>{intro}</div> : null}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}
