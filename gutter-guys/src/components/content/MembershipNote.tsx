import Link from "next/link";
import { membership, offers } from "@config/offers";
import { pages } from "@/content/pages";
import { dollars } from "@/lib/jobPrice";
import {
  membershipCovers,
  membershipFrom,
  membershipShown,
  membershipWho,
} from "@/lib/membership";

/** True when the membership covers a service (a services.ts slug). */
export const membershipCoversService = (slug: string): boolean =>
  Boolean(
    membership?.visits.some(
      (v) => offers.find((o) => o.id === v.offer)?.service === slug,
    ),
  );

/**
 * One line about the home care membership, with a link to its page. With
 * `service`, only on pages of services it covers. Hidden when the
 * membership is off or prices are hidden. Everything comes from
 * config/offers.ts.
 */
export function MembershipNote({
  service,
  className = "",
}: {
  service?: string;
  className?: string;
}) {
  if (!membership || !membershipShown()) return null;
  if (service && !membershipCoversService(service)) return null;
  return (
    <p className={className}>
      Want it all on a set schedule? Our home care membership covers your{" "}
      {membershipCovers()} from {dollars(membershipFrom())} a month.{" "}
      {membershipWho()}{" "}
      <Link href={pages.membership.path} className="font-semibold underline">
        See what the membership covers
      </Link>
      .
    </p>
  );
}
