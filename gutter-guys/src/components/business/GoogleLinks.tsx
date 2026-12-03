import { business } from "@config/business";
import { showPlaceholders } from "@/lib/site";

type Tone = "dark" | "light";

const styles: Record<Tone, { primary: string; secondary: string; placeholder: string }> = {
  dark: {
    primary: "bg-white text-navy hover:bg-off-white",
    secondary: "border-2 border-white/70 text-white hover:border-sky hover:text-sky",
    placeholder: "border-2 border-dashed border-steel-light text-steel-light",
  },
  light: {
    primary: "bg-navy text-white hover:bg-navy-soft",
    secondary: "border-2 border-navy text-navy hover:bg-off-white",
    placeholder: "border-2 border-dashed border-steel text-muted",
  },
};

const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-semibold no-underline";

/**
 * Links to the Google Business Profile and its "write a review" box, from
 * config/business.ts. Hidden on the live site until set; previews show a
 * clearly marked placeholder so you can see where they go.
 */
export function GoogleLinks({ tone = "light", className = "" }: { tone?: Tone; className?: string }) {
  const profile = business.profiles.googleBusinessProfile.trim();
  const review = business.googleReviewUrl.trim();
  const s = styles[tone];

  if (!profile && !review) {
    if (!showPlaceholders) return null;
    return (
      <p className={`${base} ${s.placeholder} ${className}`}>Placeholder: your Google profile and review links go here</p>
    );
  }

  return (
    <ul className={`flex flex-wrap gap-3 ${className}`} aria-label={`${business.name} on Google`}>
      {profile ? (
        <li>
          <a href={profile} target="_blank" rel="me noopener" className={`${base} ${s.primary}`}>
            See us on Google <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ) : null}
      {review ? (
        <li>
          <a href={review} target="_blank" rel="noopener" className={`${base} ${s.secondary}`}>
            Leave a Google review <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ) : null}
    </ul>
  );
}
