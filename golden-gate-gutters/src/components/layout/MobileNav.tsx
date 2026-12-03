"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { MenuIcon } from "@/components/ui/icons";
import { siteConfig } from "@/content/site";
import type { NavItem } from "./SiteHeader";

/** Disclosure menu for small screens. Closes on Escape and on navigation. */
export function MobileNav({ nav }: { nav: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState<string | null>(null);
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  // Close the menu when the route changes (the layout stays mounted).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 items-center gap-2 rounded-md border-2 border-navy px-3 text-navy"
      >
        <MenuIcon open={open} className="size-5" />
        <span>Menu</span>
      </button>
      <nav
        id={id}
        aria-label="Main"
        hidden={!open}
        className="absolute inset-x-0 top-[4.5rem] z-40 border-b border-line bg-cream shadow-lg sm:top-[5rem]"
      >
        <ul className="mx-auto grid max-w-6xl gap-1 px-4 py-3 sm:px-6">
          {nav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-md px-3 py-3 text-lg text-navy no-underline hover:bg-cream-deep"
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/quote"
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-3 text-lg text-navy no-underline hover:bg-cream-deep"
            >
              {siteConfig.cta.quote}
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
