import type { ReactNode } from "react";

type SectionProps = {
  id?: string;
  tone?: "cream" | "deep" | "white" | "navy";
  /** Accessible name for the section, usually the id of its heading. */
  labelledBy?: string;
  className?: string;
  children: ReactNode;
};

const tones = {
  cream: "bg-cream text-navy",
  deep: "bg-cream-deep text-navy",
  white: "bg-white text-navy",
  navy: "surface-dark bg-navy text-cream",
} as const;

export function Section({ id, tone = "cream", labelledBy, className = "", children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${tones[tone]} ${className}`}>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">{children}</div>
    </section>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  children,
  tone = "light",
}: {
  id: string;
  eyebrow?: string;
  children: ReactNode;
  tone?: "light" | "dark";
}) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? (
        <p className={`mb-3 text-sm uppercase tracking-[0.18em] ${tone === "dark" ? "text-gold" : "text-muted"}`}>{eyebrow}</p>
      ) : null}
      <h2 id={id} className={`text-4xl sm:text-5xl ${tone === "dark" ? "text-cream" : "text-navy"}`}>
        {children}
      </h2>
    </div>
  );
}
