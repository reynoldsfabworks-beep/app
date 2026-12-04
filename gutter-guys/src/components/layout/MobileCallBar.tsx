import Link from "next/link";
import { quoteLabel } from "@/lib/format";
import { business } from "@config/business";
import { CallLink } from "@/components/ui/CallLink";
import { PhoneIcon } from "@/components/ui/icons";

/** Sticky call and quote bar on small screens. Plain links, so it works without JavaScript. */
export function MobileCallBar() {
  return (
    <nav
      aria-label="Call or get a quote"
      className="surface-dark fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-navy px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="grid grid-cols-[1.4fr_1fr] gap-2">
        <CallLink
          location="mobile-bar"
          className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-sky px-3 font-semibold text-navy no-underline"
        >
          <PhoneIcon className="size-5" />
          <span>
            Call <span className="font-display">{business.phone.display}</span>
          </span>
        </CallLink>
        <Link
          href="/quote"
          className="flex min-h-12 items-center justify-center rounded-lg border-2 border-white px-3 font-semibold text-white no-underline"
        >
          {quoteLabel}
        </Link>
      </div>
    </nav>
  );
}
