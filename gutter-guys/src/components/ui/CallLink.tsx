"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";
import { telHref } from "@/lib/site";

type CallLinkProps = {
  /** Where on the site this link is, for analytics (e.g. "hero", "footer"). */
  location: string;
  className?: string;
  children: ReactNode;
};

/** Click-to-call link that records a "Call Click" event. A plain tel: link without JavaScript. */
export function CallLink({ location, className, children }: CallLinkProps) {
  return (
    <a href={telHref} className={className} onClick={() => trackEvent({ name: "Call Click", props: { location } })}>
      {children}
    </a>
  );
}
