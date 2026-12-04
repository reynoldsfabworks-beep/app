import Link from "next/link";
import { business } from "@config/business";
import { ctaFor } from "@/lib/cta";
import { ArrowIcon, MessageIcon, PhoneIcon } from "./icons";
import { CallLink } from "./CallLink";
import { TextLink } from "./TextLink";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-3 text-base font-semibold no-underline transition-colors";

/** Sky call button with the phone number. Works on any background (navy text on sky). */
export function CallButton({
  location,
  className = "",
  label,
}: {
  location: string;
  className?: string;
  label?: string;
}) {
  return (
    <CallLink
      location={location}
      className={`${base} bg-sky text-navy hover:bg-sky-deep ${className}`}
    >
      <PhoneIcon className="size-5" />
      <span>
        {label ? `${label} ` : "Call "}
        <span className="font-display tracking-wide">
          {business.phone.display}
        </span>
      </span>
    </CallLink>
  );
}

/**
 * Secondary button to book online (or the quote form when booking is off).
 * `service` picks the right page for one service. `tone` sets the outline
 * color for the background it sits on.
 */
export function QuoteButton({
  tone = "light",
  className = "",
  service,
  href,
  children,
}: {
  tone?: "light" | "dark";
  className?: string;
  service?: string;
  href?: string;
  children?: React.ReactNode;
}) {
  const cta = ctaFor(service);
  const colors =
    tone === "dark"
      ? "border-2 border-white text-white hover:bg-white hover:text-navy"
      : "border-2 border-navy text-navy hover:bg-navy hover:text-white";
  return (
    <Link href={href ?? cta.href} className={`${base} ${colors} ${className}`}>
      <span>{children ?? cta.label}</span>
      <ArrowIcon className="size-5" />
    </Link>
  );
}

/** Outline button that opens a text message, for sending photos. Hidden when the number takes no texts. */
export function TextButton({
  location,
  tone = "light",
  className = "",
  label = "Text us photos",
}: {
  location: string;
  tone?: "light" | "dark";
  className?: string;
  label?: string;
}) {
  if (!business.phone.texts) return null;
  const colors =
    tone === "dark"
      ? "border-2 border-white text-white hover:bg-white hover:text-navy"
      : "border-2 border-navy text-navy hover:bg-navy hover:text-white";
  return (
    <TextLink
      location={location}
      body={`Hi ${business.name}, I would like a price. Here are photos of the job:`}
      className={`${base} ${colors} ${className}`}
    >
      <MessageIcon className="size-5" />
      <span>{label}</span>
    </TextLink>
  );
}
