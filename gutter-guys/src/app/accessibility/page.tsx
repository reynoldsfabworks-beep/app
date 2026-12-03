import { LegalPage } from "@/components/content/LegalPage";
import { pages } from "@/content/pages";
import { accessibilityStatement } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const copy = pages.accessibility;

export const metadata = pageMetadata(copy);

export default function AccessibilityPage() {
  return <LegalPage copy={copy} doc={accessibilityStatement} crumb="Accessibility" />;
}
