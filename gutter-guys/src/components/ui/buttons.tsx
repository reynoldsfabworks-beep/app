import Link from "next/link";
import { business } from "@config/business";
import { ctaFor, jobsOnline } from "@/lib/cta";
import { ArrowIcon, MessageIcon, PhoneIcon } from "./icons";
import { CallLink } from "./CallLink";
import { TextLink } from "./TextLink";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-3 text-base font-semibold no-underline transition-colors";

const outline = {
  light: "border-2 border-navy text-navy hover:bg-navy hover:text-white",
  dark: "border-2 border-white text-white hover:bg-white hover:text-navy",
};

/**
 * Call button with the phone number. Solid sky by default (navy text on
 * sky works on any background); `outline` for when another button leads.
 */
export function CallButton({
  location,
  className = "",
  label,
  outline: asOutline,
}: {
  location: string;
  className?: string;
  label?: string;
  /** Outline instead of solid sky, on a "light" or "dark" background. */
  outline?: "light" | "dark";
}) {
  const colors = asOutline
    ? outline[asOutline]
    : "bg-sky text-navy hover:bg-sky-deep";
  return (
    <CallLink location={location} className={`${base} ${colors} ${className}`}>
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
  return (
    <Link
      href={href ?? cta.href}
      className={`${base} ${outline[tone]} ${className}`}
    >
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
  body = `Hi ${business.name}, I would like a price. Here are photos of the job:`,
}: {
  location: string;
  tone?: "light" | "dark";
  className?: string;
  label?: string;
  /** Starts the text message. */
  body?: string;
}) {
  if (!business.phone.texts) return null;
  const colors = outline[tone];
  return (
    <TextLink
      location={location}
      body={body}
      className={`${base} ${colors} ${className}`}
    >
      <MessageIcon className="size-5" />
      <span>{label}</span>
    </TextLink>
  );
}

/**
 * The main actions for a page. With online booking on, "See my price" leads
 * (solid sky) and calling and texting follow as outlines, so most people
 * price and book on their own. With it off, calling leads.
 */
export function MainActions({
  location,
  service,
  tone = "dark",
  text = true,
}: {
  location: string;
  /** Service slug, so the price button opens that service. */
  service?: string;
  tone?: "light" | "dark";
  /** Show the Text button too. */
  text?: boolean;
}) {
  const textButton = text ? (
    <TextButton tone={tone} location={`${location}-text`} />
  ) : null;
  if (!jobsOnline())
    return (
      <>
        <CallButton location={location} />
        <QuoteButton tone={tone} service={service} />
        {textButton}
      </>
    );
  const cta = ctaFor(service);
  const priced = cta.href.startsWith("/book");
  return (
    <>
      <Link
        href={cta.href}
        className={`${base} bg-sky text-navy hover:bg-sky-deep`}
      >
        <span>{priced ? "See my price" : cta.label}</span>
        <ArrowIcon className="size-5" />
      </Link>
      <CallButton location={location} outline={tone} />
      {textButton}
    </>
  );
}
