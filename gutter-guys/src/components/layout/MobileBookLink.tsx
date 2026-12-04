"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * The main button in the phone bar. On a service or guide page it opens the
 * booking form for that job; on the booking page it jumps to the price box
 * instead of reloading the form.
 */
export function MobileBookLink({
  hrefs,
  className,
}: {
  /** Page path to booking link, e.g. "/services/window-cleaning". */
  hrefs: Record<string, string>;
  className: string;
}) {
  const path = usePathname();
  if (path === "/book")
    return (
      <a href="#your-price" className={className}>
        My price
      </a>
    );
  return (
    <Link href={hrefs[path] ?? "/book"} className={className}>
      See price
    </Link>
  );
}
