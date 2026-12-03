import { LegalPage } from "@/components/content/LegalPage";
import { pages } from "@/content/pages";
import { privacyPolicy } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const copy = pages.privacy;

export const metadata = pageMetadata(copy);

export default function PrivacyPage() {
  return <LegalPage copy={copy} doc={privacyPolicy} crumb="Privacy" />;
}
