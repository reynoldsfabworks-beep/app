import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/brand/LogoMark";
import { QuoteButton, CallButton } from "@/components/ui/buttons";
import { mainNav } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const links = [{ href: "/", label: "Home" }, ...mainNav()];
  return (
    <section aria-labelledby="nf-heading" className="bg-cream">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-muted">Error 404</p>
          <h1 id="nf-heading" className="mt-3 text-5xl text-navy sm:text-7xl">
            This page went down the drain
          </h1>
          <p className="mt-5 max-w-xl text-lg">
            We could not find the page you were looking for. It may have moved, or the link may be wrong. Try one of these instead:
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-lg text-navy underline decoration-orange decoration-2 underline-offset-4">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <QuoteButton />
            <CallButton location="404" />
          </div>
        </div>
        <LogoMark className="mx-auto w-full max-w-xs opacity-90" />
      </div>
    </section>
  );
}
