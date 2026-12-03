import Link from "next/link";
import { PageIntro } from "@/components/layout/PageIntro";
import { CallButton } from "@/components/ui/buttons";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

const copy = pages.quoteSent;

// Confirmation page for quote requests sent without JavaScript. Not for search results.
export const metadata = pageMetadata({ ...copy, noindex: true });

export default function QuoteSentPage() {
  return (
    <PageIntro heading={copy.heading} answer={copy.answer}>
      <CallButton location="quote-sent" />
      <Link href="/guides" className="inline-flex min-h-12 items-center rounded-lg border-2 border-white px-5 font-semibold text-white no-underline hover:bg-white hover:text-navy">
        Read our gutter guides
      </Link>
    </PageIntro>
  );
}
