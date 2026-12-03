import Link from "next/link";
import { siteConfig } from "@/content/site";
import { Logo } from "@/components/brand/Logo";
import { QuoteButton, CallButton } from "@/components/ui/buttons";
import { MobileNav } from "./MobileNav";

export type NavItem = { href: string; label: string };

export function SiteHeader({ nav }: { nav: NavItem[] }) {
  return (
    <header className="relative border-b border-line bg-cream">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:py-4">
        <Logo />
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-md px-3 py-2 text-[0.95rem] text-navy no-underline hover:bg-cream-deep"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <CallButton location="header" variant="outlineLight" className="!min-h-11 !px-4 text-[0.95rem]" />
          <QuoteButton className="!min-h-11 !px-4 text-[0.95rem]">{siteConfig.cta.quote}</QuoteButton>
        </div>
        <MobileNav nav={nav} />
      </div>
    </header>
  );
}
