import Link from "next/link";
import { siteConfig } from "@/content/site";
import { LogoMark } from "./LogoMark";

type LogoProps = {
  tone?: "light" | "dark";
  showTagline?: boolean;
  className?: string;
};

/** Mark + wordmark, linking home. tone="dark" is for navy backgrounds. */
export function Logo({ tone = "light", showTagline = true, className = "" }: LogoProps) {
  const dark = tone === "dark";
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-3 no-underline ${className}`}
    >
      <LogoMark
        className="h-11 w-auto shrink-0 sm:h-12"
        bridgeColor={dark ? "var(--color-orange-bright)" : "var(--color-orange)"}
        baseColor={dark ? "var(--color-cream)" : "var(--color-navy)"}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[1.35rem] font-extrabold uppercase tracking-wide sm:text-[1.5rem] ${dark ? "text-cream" : "text-navy"}`}
        >
          Golden Gate
        </span>
        <span
          className={`font-display text-[1.35rem] font-extrabold uppercase tracking-[0.2em] sm:text-[1.5rem] ${dark ? "text-orange-bright" : "text-orange"}`}
        >
          Gutters
        </span>
        {showTagline ? (
          <span
            className={`mt-1 hidden text-[0.625rem] uppercase tracking-[0.18em] sm:block ${dark ? "text-cream/85" : "text-muted"}`}
          >
            {siteConfig.tagline}
          </span>
        ) : null}
        {/* After all visible words, so the link's name starts with them (WCAG 2.5.3, label in name). */}
        <span className="sr-only">, home page</span>
      </span>
    </Link>
  );
}
