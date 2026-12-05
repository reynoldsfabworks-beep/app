import Link from "next/link";
import { ctaFor } from "@/lib/cta";
import { cacheLife } from "next/cache";
import { business } from "@config/business";
import { counties } from "@config/areas";
import { enabledServices, handyman } from "@config/services";
import { Wordmark } from "@/components/brand/Logo";
import { BrandMark } from "@/components/brand/BrandMark";
import { CallLink } from "@/components/ui/CallLink";
import { GoogleLinks } from "@/components/business/GoogleLinks";
import { LicenseNotice } from "@/components/business/LicenseNotice";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { brandLine, pages } from "@/content/pages";
import { countyPath } from "@/lib/areas";
import { formatHours } from "@/lib/hours";
import { bayAreaYear } from "@/lib/season";
import { membershipShown } from "@/lib/membership";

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

const linkClass =
  "text-steel-light no-underline hover:text-white hover:underline";

export async function SiteFooter() {
  const year = await currentYear();
  // Google has its own buttons (GoogleLinks); the rest are listed as text links.
  const profiles = (
    Object.keys(business.profiles) as (keyof typeof business.profiles)[]
  ).filter(
    (k) => k !== "googleBusinessProfile" && business.profiles[k].trim() !== "",
  );

  return (
    <footer className="surface-dark bg-navy-deep text-white">
      <div
        className="gutter-bar mx-auto -translate-y-1/2 max-w-6xl"
        aria-hidden="true"
      />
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
              Based in {business.baseCity}, {business.state}. Serving the{" "}
              {business.region}
              {business.travelRadius
                ? ` and cities within ${business.travelRadius}`
                : " and nearby counties"}
              .
            </span>
            <CallLink
              location="footer"
              className="mt-2 font-display text-2xl text-sky no-underline hover:underline"
            >
              {business.phone.display}
            </CallLink>
            {business.phone.texts ? (
              <a href={`sms:${business.phone.e164}`} className={linkClass}>
                Text us at {business.phone.display}
              </a>
            ) : null}
            {business.email ? (
              <a href={`mailto:${business.email}`} className={linkClass}>
                {business.email}
              </a>
            ) : null}
            {business.hours?.length ? (
              <span className="text-steel-light">
                {formatHours(business.hours)}
              </span>
            ) : null}
          </address>
          <LicenseNotice className="mt-3 text-steel-light" />
          <GoogleLinks tone="dark" className="mt-5" />
          {profiles.length > 0 ? (
            <ul
              className="mt-5 flex flex-wrap gap-x-4 gap-y-2"
              aria-label="Find us online"
            >
              {profiles.map((k) => (
                <li key={k}>
                  <a
                    href={business.profiles[k]}
                    className={linkClass}
                    rel="me noopener"
                    target="_blank"
                  >
                    {profileLabels[k]}
                    <span className="sr-only"> (opens in a new tab)</span>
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
            {handyman.enabled ? (
              <li>
                <Link href={`/services#${handyman.slug}`} className={linkClass}>
                  {handyman.name}
                </Link>
              </li>
            ) : null}
            <li>
              <Link href={pages.storefronts.path} className={linkClass}>
                Storefront windows
              </Link>
            </li>
            <li>
              <Link href="/pricing" className={linkClass}>
                Pricing
              </Link>
            </li>
            <li>
              <Link href={pages.plans.path} className={linkClass}>
                Repeat plans
              </Link>
            </li>
            {membershipShown() ? (
              <li>
                <Link href={pages.membership.path} className={linkClass}>
                  Home care membership
                </Link>
              </li>
            ) : null}
            <li>
              <Link href={pages.giftCertificates.path} className={linkClass}>
                Gift certificates
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Service areas">
          <h2 className="text-base tracking-wide text-white">
            Bay Area counties
          </h2>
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
              { href: pages.realEstate.path, label: "For real estate agents" },
              {
                href: pages.propertyManagers.path,
                label: "For landlords and property managers",
              },
              {
                href: pages.communities.path,
                label: "For HOAs and apartment complexes",
              },
              { href: "/contact", label: "Contact" },
              { href: ctaFor().href, label: ctaFor().label },
              ...(ctaFor().href === "/book"
                ? [{ href: "/quote", label: "Send photos for a price" }]
                : []),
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
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 text-sm text-steel-light sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {business.legalName ?? business.name}. Gutter and window
            cleaning and home care in the {business.region}.
          </p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {[
                { href: "/privacy", label: "Privacy policy" },
                { href: "/terms", label: "Terms" },
                { href: "/cookies", label: "Cookie policy" },
                { href: "/accessibility", label: "Accessibility" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <CookieSettingsButton className="text-steel-light underline-offset-4 hover:text-white hover:underline" />
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
