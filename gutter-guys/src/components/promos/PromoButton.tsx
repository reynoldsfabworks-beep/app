import Link from "next/link";
import { CallLink } from "@/components/ui/CallLink";
import { jobsOnline } from "@/lib/cta";
import { promoAction } from "@/lib/promos";

/** A promotion's button (a link, a call link or nothing), set on the owner page. */
export function PromoButton({
  link,
  headline,
  className,
}: {
  link: string;
  headline: string;
  className?: string;
}) {
  const action = promoAction(link, jobsOnline());
  if (!action) return null;
  return action.kind === "call" ? (
    <CallLink location="promo" className={className}>
      {action.label}
    </CallLink>
  ) : (
    <Link href={action.href} className={className}>
      {action.label}
      <span className="sr-only">: {headline}</span>
    </Link>
  );
}
