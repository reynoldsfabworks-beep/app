import Link from "next/link";
import { business } from "@config/business";

type Tone = "dark" | "light";

const styles: Record<Tone, { primary: string; secondary: string }> = {
  dark: {
    primary: "bg-white text-navy hover:bg-off-white",
    secondary: "border-2 border-white/70 text-white hover:border-sky hover:text-sky",
  },
  light: {
    primary: "bg-navy text-white hover:bg-navy-soft",
    secondary: "border-2 border-navy text-navy hover:bg-off-white",
  },
};

const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-semibold no-underline";

/**
 * Buttons for the Google Business Profile and its "write a review" box, from
 * config/business.ts. "See us on Google" shows once the profile link is set.
 * "Leave a Google review" always shows: it opens Google once googleReviewUrl
 * is set, and until then /review, a short page that says reviews open soon.
 */
export function GoogleLinks({ tone = "light", className = "" }: { tone?: Tone; className?: string }) {
  const profile = business.profiles.googleBusinessProfile.trim();
  const review = business.googleReviewUrl.trim();
  const s = styles[tone];

  return (
    <ul className={`flex flex-wrap gap-3 ${className}`} aria-label={`${business.name} on Google`}>
      {profile ? (
        <li>
          <a href={profile} target="_blank" rel="me noopener" className={`${base} ${s.primary}`}>
            See us on Google <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ) : null}
      <li>
        {review ? (
          <a href={review} target="_blank" rel="noopener" className={`${base} ${s.secondary}`}>
            Leave a Google review <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <Link href="/review" className={`${base} ${s.secondary}`}>
            Leave a Google review
          </Link>
        )}
      </li>
    </ul>
  );
}
