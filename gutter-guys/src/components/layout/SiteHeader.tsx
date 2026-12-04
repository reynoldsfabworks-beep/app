import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { CallLink } from "@/components/ui/CallLink";
import { PhoneIcon } from "@/components/ui/icons";
import { business } from "@config/business";
import { isAlwaysOpen } from "@/lib/hours";
import { canBookOnline } from "@/lib/bookingStatus";
import { mainNav } from "@/lib/nav";
import { MobileNav } from "./MobileNav";

export function SiteHeader() {
  const nav = canBookOnline("gutter-cleaning")
    ? [...mainNav, { href: "/book", label: "Book online" }]
    : mainNav;
  return (
    <header className="surface-dark relative z-30 bg-navy text-white">
      <InfoBar />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6">
        <Logo tone="dark" />

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-md px-3 py-2 font-semibold whitespace-nowrap text-white no-underline hover:bg-navy-soft hover:text-sky"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <CallLink
            location="header"
            className="hidden min-h-11 items-center gap-2 rounded-lg bg-sky px-4 font-semibold text-navy no-underline hover:bg-sky-deep sm:inline-flex"
          >
            <PhoneIcon className="size-4" />
            <span className="font-display tracking-wide whitespace-nowrap">
              {business.phone.display}
            </span>
          </CallLink>
          <MobileNav nav={nav} />
        </div>
      </div>
    </header>
  );
}

/**
 * A thin bar above the header with short facts from config. Longer facts
 * only show on wider screens so it stays on one line on a phone.
 */
function InfoBar() {
  const parts: { text: string; from?: "sm" | "lg" }[] = [];
  if (isAlwaysOpen(business.hours))
    parts.push({ text: "Open 24 hours, 7 days a week" });
  if (business.phone.texts)
    parts.push({
      text: isAlwaysOpen(business.hours)
        ? "Call or text any time"
        : "Call or text",
      from: "sm",
    });
  if (business.insurance)
    parts.push({ text: business.insurance.short, from: "lg" });
  if (parts.length === 0) return null;
  const show = { sm: "hidden sm:inline", lg: "hidden lg:inline" } as const;
  return (
    <div className="border-b border-white/10 bg-navy-deep text-sm">
      <p className="mx-auto max-w-6xl px-4 py-2 text-center text-steel-light sm:px-6">
        {parts.map((part, i) => (
          <span
            key={part.text}
            className={part.from ? show[part.from] : undefined}
          >
            {i > 0 ? <span aria-hidden="true"> · </span> : null}
            {i === 0 ? (
              <strong className="font-semibold text-white">{part.text}</strong>
            ) : (
              part.text
            )}
          </span>
        ))}
      </p>
    </div>
  );
}
