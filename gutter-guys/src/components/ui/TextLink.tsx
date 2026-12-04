"use client";

import type { ReactNode } from "react";
import { business } from "@config/business";
import { trackEvent } from "@/lib/analytics";

type TextLinkProps = {
  /** Where on the site this link is, for analytics (e.g. "hero", "mobile-bar"). */
  location: string;
  /** Starts the message, e.g. "Hi Gutter Guys, here are photos of the job:". */
  body?: string;
  className?: string;
  children: ReactNode;
};

/**
 * Opens a text message to the business, with a first line filled in.
 * Records a "Text Click" event. A plain sms: link without JavaScript.
 */
export function TextLink({
  location,
  body,
  className,
  children,
}: TextLinkProps) {
  // "?&body=" works in both iPhone and Android messaging apps.
  const href = `sms:${business.phone.e164}${body ? `?&body=${encodeURIComponent(body)}` : ""}`;
  return (
    <a
      href={href}
      className={className}
      onClick={() => trackEvent({ name: "Text Click", props: { location } })}
    >
      {children}
    </a>
  );
}
