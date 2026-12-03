import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { CallLink } from "@/components/ui/CallLink";
import { PhoneIcon } from "@/components/ui/icons";
import { business } from "@config/business";
import { mainNav } from "@/lib/nav";
import { MobileNav } from "./MobileNav";

export function SiteHeader() {
  return (
    <header className="surface-dark relative z-30 bg-navy text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6">
        <Logo tone="dark" />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-md px-3 py-2 font-semibold text-white no-underline hover:bg-navy-soft hover:text-sky"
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
            <span className="font-display tracking-wide">
              {business.phone.display}
            </span>
          </CallLink>
          <MobileNav nav={mainNav} />
        </div>
      </div>
    </header>
  );
}
