import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { titleSuffix } from "@/lib/seo";
import { mainNav } from "@/lib/nav";

export const metadata: Metadata = {
  title: { absolute: `Page not found${titleSuffix}` },
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const links = [{ href: "/", label: "Home" }, ...mainNav];
  return (
    <section aria-labelledby="nf-heading" className="surface-dark bg-navy text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-sm font-semibold tracking-[0.14em] text-steel-light uppercase">Error 404</p>
          <h1 id="nf-heading" className="mt-3 text-5xl sm:text-6xl">
            This page went down the <span className="text-sky">drain</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-steel-light">
            We could not find that page. It may have moved, or the link may be wrong. Give us a call, or try one of these:
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <CallButton location="404" />
            <QuoteButton tone="dark" />
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-lg font-semibold text-white underline decoration-sky decoration-2 underline-offset-4">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <BrandMark className="mx-auto hidden w-full max-w-[16rem] md:block" />
      </div>
    </section>
  );
}
