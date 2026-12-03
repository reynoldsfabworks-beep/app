import Link from "next/link";
import { cacheLife } from "next/cache";
import { business } from "@/content/business";
import { siteConfig } from "@/content/site";
import { Logo } from "@/components/brand/Logo";
import { CallLink } from "@/components/ui/CallLink";
import { entitySentence } from "@/lib/site";
import { bayAreaYear } from "@/lib/season";
import { confirmedCities } from "@/lib/cities";
import { isLivePath } from "@/lib/nav";
import type { NavItem } from "./SiteHeader";

async function currentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return bayAreaYear(new Date());
}

export async function SiteFooter({ nav }: { nav: NavItem[] }) {
  const year = await currentYear();
  const cities = confirmedCities();
  return (
    <footer className="surface-dark bg-navy text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo tone="dark" />
          <p className="mt-5 text-cream/90">{entitySentence()}</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-xl tracking-wide text-orange-bright">Explore</h2>
          <ul className="mt-3 grid gap-2">
            {[{ href: "/", label: "Home" }, ...nav, { href: "/quote", label: siteConfig.cta.quote }].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-cream no-underline hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-xl tracking-wide text-orange-bright">Contact</h2>
          <ul className="mt-3 grid gap-2">
            <li>
              <CallLink location="footer" className="text-cream underline decoration-orange-bright decoration-2 underline-offset-4">
                {business.phone.display}
              </CallLink>
            </li>
            {business.email ? (
              <li>
                <a href={`mailto:${business.email}`} className="text-cream underline underline-offset-4">
                  {business.email}
                </a>
              </li>
            ) : null}
            {business.hours?.map((h) => (
              <li key={h.days.join()} className="text-cream/90">
                {h.days.join(", ")}: {h.opens} to {h.closes}
              </li>
            ))}
          </ul>
          {cities.length > 0 ? (
            <>
              <h2 className="mt-8 text-xl tracking-wide text-orange-bright">Service area</h2>
              <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
                {cities.map((c) => (
                  <li key={c.slug}>
                    {isLivePath(`/service-area/${c.slug}`) ? (
                      <Link href={`/service-area/${c.slug}`} className="text-cream no-underline hover:underline">
                        {c.name}
                      </Link>
                    ) : (
                      <span className="text-cream/90">{c.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-cream/85 sm:px-6">
          <p>
            © {year} {business.name}
          </p>
          <Link href="/privacy" className="text-cream/90 underline underline-offset-4 hover:text-cream">
            Privacy policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
