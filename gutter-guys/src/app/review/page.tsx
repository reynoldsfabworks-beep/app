import { business } from "@config/business";
import { PageIntro } from "@/components/layout/PageIntro";
import { CallButton, TextButton } from "@/components/ui/buttons";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

const copy = pages.review;

/**
 * /review: the "Leave a Google review" buttons and a short link for printed
 * cards, door hangers and receipts. Once googleReviewUrl is set in
 * config/business.ts, next.config.ts sends /review straight to Google's
 * "write a review" box and this page is never seen. Until then it says
 * reviews open soon and how to tell us how the job went. Not for search
 * results.
 */
export const metadata = pageMetadata({ ...copy, noindex: true });

export default function ReviewPage() {
  const profile = business.profiles.googleBusinessProfile.trim();
  return (
    <PageIntro heading={copy.heading} answer={copy.answer}>
      <CallButton location="review" />
      <TextButton
        tone="dark"
        location="review-text"
        label="Text us"
        body={`Hi ${business.name}, here is how the job went:`}
      />
      {profile ? (
        <a
          href={profile}
          target="_blank"
          rel="me noopener"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border-2 border-white px-5 py-3 text-base font-semibold text-white no-underline transition-colors hover:bg-white hover:text-navy"
        >
          See us on Google <span className="sr-only">(opens in a new tab)</span>
        </a>
      ) : null}
    </PageIntro>
  );
}
