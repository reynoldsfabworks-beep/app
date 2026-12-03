import Link from "next/link";
import { siteConfig } from "@/content/site";
import { business } from "@/content/business";
import { CallLink } from "@/components/ui/CallLink";
import { PhoneIcon } from "@/components/ui/icons";

/** Sticky bottom bar on small screens: call and quote, always one tap away. */
export function MobileCallBar() {
  return (
    <div
      className="surface-dark fixed inset-x-0 bottom-0 z-50 border-t border-white/15 bg-navy px-3 pt-2 shadow-[0_-6px_24px_rgba(11,33,53,0.25)] md:hidden"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto grid max-w-md grid-cols-[1.35fr_1fr] gap-2">
        <CallLink
          location="mobile-bar"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-orange px-3 text-[0.95rem] font-semibold text-white no-underline"
        >
          <PhoneIcon className="size-5 shrink-0" />
          <span>
            {siteConfig.cta.callPrefix} {business.phone.display}
          </span>
        </CallLink>
        <Link
          href="/quote"
          className="inline-flex min-h-12 items-center justify-center rounded-md border-2 border-cream px-3 text-[0.95rem] font-semibold text-cream no-underline"
        >
          {siteConfig.cta.quote}
        </Link>
      </div>
    </div>
  );
}
