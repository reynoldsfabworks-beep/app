import Link from "next/link";
import type { ReactNode } from "react";
import { callLabel } from "@/lib/site";
import { siteConfig } from "@/content/site";
import { CallLink } from "./CallLink";
import { PhoneIcon } from "./icons";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 py-3 text-base font-semibold no-underline transition-colors duration-150 sm:px-6";

export const buttonStyles = {
  primary: `${base} bg-orange text-white hover:bg-orange-hover`,
  outlineLight: `${base} border-2 border-navy text-navy hover:bg-navy hover:text-cream`,
  outlineDark: `${base} border-2 border-cream text-cream hover:bg-cream hover:text-navy`,
  solidDark: `${base} bg-cream text-navy hover:bg-white`,
} as const;

type Variant = keyof typeof buttonStyles;

export function QuoteButton({
  variant = "primary",
  className = "",
  children,
}: {
  variant?: Variant;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Link href="/quote" className={`${buttonStyles[variant]} ${className}`}>
      {children ?? siteConfig.cta.quote}
    </Link>
  );
}

export function CallButton({
  location,
  variant = "outlineLight",
  className = "",
}: {
  location: string;
  variant?: Variant;
  className?: string;
}) {
  return (
    <CallLink location={location} className={`${buttonStyles[variant]} ${className}`}>
      <PhoneIcon className="size-5 shrink-0" />
      {callLabel}
    </CallLink>
  );
}
