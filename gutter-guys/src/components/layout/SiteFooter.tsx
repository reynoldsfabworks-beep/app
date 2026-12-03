import Link from "next/link";
import { cacheLife } from "next/cache";
import { business } from "@config/business";
import { counties } from "@config/areas";
import { enabledServices } from "@config/services";
import { Wordmark } from "@/components/brand/Logo";
import { BrandMark } from "@/components/brand/BrandMark";
import { CallLink } from "@/components/ui/CallLink";
import { brandLine } from "@/content/pages";
import { countyPath } from "@/lib/areas";
import { formatHours } from "@/lib/hours";
import { bayAreaYear } from "@/lib/season";

/** Year read inside a cached function so pages stay static and refresh daily. */
async function currentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return bayAreaYear(new Date());
}

const profileLabels: Record<keyof typeof business.profiles, string> = {
  googleBusinessProfile: "Google",
  yelp: "Yelp",
  facebook: "Facebook",
  instagram: "Instagram",
  nextdoor: "Nextdoor",
  angi: "Angi",
};

const linkClass = "text-steel-light no-underline hover:text-white hover:underline";

export async function SiteFooter() {
  const year = await currentYear();
  const profiles = (Object.keys(business.profiles) as (keyof typeof business.profiles)[]).filter(
    (k) => business.profiles[k].trim() !== "",
  );

  return (
    <footer className="surface-dark bg-navy-deep text-white">
      <div className="gutter-bar mx-auto -translate-y-1/2 max-w-6xl" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-8 pb-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <BrandMark className="h-12 w-12 shrink-0" />
            <Wordmark tone="dark" className="text-lg" />
          </div>
          {/* Name, area and phone: identical wherever they appear. */}
          <address className="mt-6 grid gap-1 not-italic">
            <strong className="text-white">{brandLine}</strong>
            <span className="text-steel-light">
              Based in {business.baseCity}, {business.state}. Serving the {business.region} and nearby counties.
            </span>
            <CallLink location="footer" className="mt-2 font-display text-2xl text-sky no-underline hover:underline">
              {business.phone.display}
            </CallLink>
            {business.email ? (
              <a href={`mailto:${business.email}`} className={linkClass}>
                {business.email}
              </a>
            ) : null}
            {business.hours?.length ? <span className="text-steel-light">{formatHours(business.hours)}</span> : null}
            {business.license ? (
              <span className="text-steel-light">
                {business.license.label} #{business.license.number}
              </span>
            ) : null}
          </address>
          {profiles.length > 0 ? (
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2" aria-label="Find us online">
              {profiles.map((k) => (
                <li key={k}>
                  <a href={business.profiles[k]} className={linkClass} rel="me noopener" target="_blank">
                    {profileLabels[k]}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <nav aria-label="Services">
          <h2 className="text-base tracking-wide text-white">Services</h2>
          <ul className="mt-3 grid gap-2">
            {enabledServices.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className={linkClass}>
                  {s.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/pricing" className={linkClass}>
                Pricing
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Service areas">
          <h2 className="text-base tracking-wide text-white">Bay Area counties</h2>
          <ul className="mt-3 grid gap-2">
            {counties
              .filter((c) => c.tier === "core")
              .map((c) => (
                <li key={c.slug}>
                  <Link href={countyPath(c)} className={linkClass}>
                    {c.name}
                  </Link>
                </li>
              ))}
            <li>
              <Link href="/service-areas" className={linkClass}>
                All service areas
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Company">
          <h2 className="text-base tracking-wide text-white">Company</h2>
          <ul className="mt-3 grid gap-2">
            {[
              { href: "/about", label: "About" },
              { href: "/guides", label: "Guides" },
              { href: "/faq", label: "FAQ" },
              { href: "/contact", label: "Contact" },
              { href: "/quote", label: "Get a quote" },
              { href: "/privacy", label: "Privacy" },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={linkClass}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-steel-light sm:px-6">
          © {year} {business.legalName ?? business.name}. Gutter cleaning and gutter care in the{" "}
          {business.region}.
        </p>
      </div>
    </footer>
  );
}
