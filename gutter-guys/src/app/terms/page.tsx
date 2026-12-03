import { LegalPage } from "@/components/content/LegalPage";
import { pages } from "@/content/pages";
import { termsOfUse } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const copy = pages.terms;

export const metadata = pageMetadata(copy);

export default function TermsPage() {
  return <LegalPage copy={copy} doc={termsOfUse} crumb="Terms" />;
}
