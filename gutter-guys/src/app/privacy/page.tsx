import { Sections } from "@/components/content/Blocks";
import { PageIntro } from "@/components/layout/PageIntro";
import { pages } from "@/content/pages";
import { privacySections, privacyUpdated } from "@/content/privacy";
import { pageMetadata } from "@/lib/seo";

const copy = pages.privacy;

export const metadata = pageMetadata(copy);

export default function PrivacyPage() {
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} trail={[{ name: "Privacy", path: copy.path }]} lastUpdated={privacyUpdated} />
      <div className="bg-white">
        <div className="prose-gg mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 [&>h2:first-child]:mt-0">
          <Sections sections={privacySections} />
        </div>
      </div>
    </>
  );
}
