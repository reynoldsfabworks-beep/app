import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { LegalPage } from "@/components/content/LegalPage";
import { pages } from "@/content/pages";
import { cookiePolicy } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const copy = pages.cookies;

export const metadata = pageMetadata(copy);

export default function CookiesPage() {
  return (
    <LegalPage copy={copy} doc={cookiePolicy} crumb="Cookie policy">
      <p>
        <CookieSettingsButton className="inline-flex min-h-12 items-center rounded-lg bg-navy px-5 font-semibold text-white hover:bg-navy-soft" />
      </p>
    </LegalPage>
  );
}
