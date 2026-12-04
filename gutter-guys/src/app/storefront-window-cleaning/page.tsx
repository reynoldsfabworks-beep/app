import { AudiencePage } from "@/components/content/AudiencePage";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(pages.storefronts);

export default function Page() {
  return <AudiencePage audienceKey="storefronts" />;
}
