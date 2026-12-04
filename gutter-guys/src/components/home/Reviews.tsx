import { business } from "@config/business";
import { Section } from "@/components/layout/Section";
import { JsonLd } from "@/components/seo/JsonLd";
import { HOME_REVIEWS, reviewMonth, type PublicReview } from "@/lib/reviews";
import { businessId } from "@/lib/schema";
import { showPlaceholders } from "@/lib/site";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          viewBox="0 0 24 24"
          className={`size-5 ${n <= rating ? "fill-navy" : "fill-line"}`}
        >
          <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
        </svg>
      ))}
    </span>
  );
}

/** Review markup for search engines and assistants, one Review per card. */
function reviewsSchema(reviews: PublicReview[]) {
  return {
    "@context": "https://schema.org",
    "@graph": reviews.map((r) => ({
      "@type": "Review",
      itemReviewed: { "@id": businessId },
      author: { "@type": "Person", name: r.author },
      datePublished: r.date,
      reviewBody: r.body,
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating,
        bestRating: 5,
        worstRating: 1,
      },
    })),
  };
}

/**
 * "What customers say": the newest real reviews, added by the owner on the
 * owner page. Hidden on the live site until there is at least one; preview
 * builds show where the section goes.
 */
export function ReviewsSection({
  reviews,
  tone = "white",
}: {
  reviews: PublicReview[];
  tone?: "white" | "off-white";
}) {
  const shown = reviews.slice(0, HOME_REVIEWS);
  const googleLink = business.profiles.googleBusinessProfile?.trim();

  if (shown.length === 0) {
    if (!showPlaceholders) return null;
    return (
      <Section id="reviews" heading="What customers say" tone={tone}>
        <p className="max-w-2xl rounded-card border-2 border-dashed border-steel bg-white p-6">
          <strong>Preview only.</strong> Your customer reviews show here once
          you add them on your owner page (/admin, then Reviews). The live site
          hides this section until there is at least one real review.
        </p>
      </Section>
    );
  }

  return (
    <Section id="reviews" heading="What customers say" tone={tone}>
      <JsonLd data={reviewsSchema(shown)} />
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((r) => (
          <li key={r.id}>
            <figure className="flex h-full flex-col rounded-card bg-white p-6 shadow-sm ring-1 ring-line">
              <Stars rating={r.rating} />
              <span className="sr-only">Rated {r.rating} out of 5.</span>
              <blockquote className="mt-4 text-lg whitespace-pre-line">
                {r.body}
              </blockquote>
              <figcaption className="mt-auto pt-5 text-muted">
                <span className="font-semibold text-navy">{r.author}</span>
                {r.city ? `, ${r.city}` : ""}
                <span className="block text-sm">
                  {reviewMonth(r.date)}
                  {r.source && r.source !== "Other"
                    ? ` · ${r.source === "In person" || r.source === "Text or email" ? `Shared ${r.source.toLowerCase()}` : `On ${r.source}`}`
                    : ""}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {googleLink ? (
        <p className="mt-6">
          <a
            href={googleLink}
            className="font-semibold underline"
            rel="noopener"
            target="_blank"
          >
            See our reviews on Google
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      ) : null}
    </Section>
  );
}
