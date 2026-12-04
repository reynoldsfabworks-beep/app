import Link from "next/link";
import { business } from "@config/business";
import { CallLink } from "@/components/ui/CallLink";
import { TextLink } from "@/components/ui/TextLink";
import { MessageIcon, PhoneIcon } from "@/components/ui/icons";
import { jobsOnline } from "@/lib/cta";

/** Sticky call, text and book bar on small screens. Plain links, so it works without JavaScript. */
export function MobileCallBar() {
  // With online booking on, "See price" leads; otherwise calling does.
  const online = jobsOnline();
  const solid =
    "flex min-h-12 items-center justify-center gap-2 rounded-lg bg-sky px-2 font-semibold text-navy no-underline";
  const line =
    "flex min-h-12 items-center justify-center gap-2 rounded-lg border-2 border-white px-2 font-semibold text-white no-underline";
  return (
    <nav
      aria-label="Call, text or book"
      className="surface-dark fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-navy px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <div
        className={`grid gap-2 ${business.phone.texts ? "grid-cols-3" : "grid-cols-2"}`}
      >
        <CallLink location="mobile-bar" className={online ? line : solid}>
          <PhoneIcon className="size-5" />
          <span>Call</span>
        </CallLink>
        {business.phone.texts ? (
          <TextLink
            location="mobile-bar"
            body={`Hi ${business.name}, I would like a price. Here are photos of the job:`}
            className={line}
          >
            <MessageIcon className="size-5" />
            <span>Text</span>
          </TextLink>
        ) : null}
        <Link
          href={online ? "/book" : "/quote"}
          className={`${online ? solid : line} text-center leading-tight`}
        >
          {online ? "See price" : "Get a quote"}
        </Link>
      </div>
    </nav>
  );
}
