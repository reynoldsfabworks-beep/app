import Link from "next/link";
import { business } from "@config/business";
import { quoteLabel } from "@/lib/format";
import { ArrowIcon, PhoneIcon } from "./icons";
import { CallLink } from "./CallLink";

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

/** Secondary button to the quote form. `tone` sets the outline color for the background it sits on. */
export function QuoteButton({
  tone = "light",
  className = "",
  href = "/quote",
  children = quoteLabel,
}: {
  tone?: "light" | "dark";
  className?: string;
  href?: string;
  children?: React.ReactNode;
}) {
  const colors =
    tone === "dark"
      ? "border-2 border-white text-white hover:bg-white hover:text-navy"
      : "border-2 border-navy text-navy hover:bg-navy hover:text-white";
  return (
    <Link href={href} className={`${base} ${colors} ${className}`}>
      <span>{children}</span>
      <ArrowIcon className="size-5" />
    </Link>
  );
}
