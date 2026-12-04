import { AudiencePage } from "@/components/content/AudiencePage";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(pages.communities);

export default function Page() {
  return <AudiencePage audienceKey="communities" />;
}
