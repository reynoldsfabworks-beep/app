import { referral } from "@config/offers";
import type { JobDetails, ReferralRecord, Store } from "./store";

/**
 * Friend referrals: every customer who books a job online gets a link. A
 * friend who books with it gets `referral.friendPercent` off, and the
 * customer earns one credit: `referral.referrerPercent` off their next job,
 * matched by phone number. Credits are never tied to reviews.
 */

/** A referral code: "r_" plus 20 hex digits. */
export const REF_RE = /^r_[0-9a-f]{20}$/;
/** Records are deleted this long after the last booking or referral. */
export const REF_KEEP_DAYS = 365;
const DAY = 86_400_000;

/** Last 10 digits, so "+1 (510) 555-0100" and "510.555.0100" match. */
const digits = (phone: string) => phone.replace(/\D/g, "").slice(-10);

const percentOf = (total: number, percent: number) =>
  Math.min(total, Math.round((total * percent) / 100));

/** The customer's own referral record, found by phone number. */
export async function referralByPhone(
  store: Store,
  phone: string,
): Promise<ReferralRecord | null> {
  const want = digits(phone);
  if (want.length < 10) return null;
  return (
    (await store.listReferrals()).find((r) => digits(r.phone) === want) ?? null
  );
}

export type ReferralUse = {
  /** Whose link the friend used; gets a credit once the job is booked. */
  referrer: ReferralRecord | null;
  /** The customer's own record, if they have one (a credit may be used). */
  own: ReferralRecord | null;
};

/**
 * Takes the friend discount and the customer's own credit off a job about
 * to be booked. Changes `job`; nothing is saved until `saveReferrals`.
 */
export async function applyReferrals(
  store: Store,
  job: JobDetails,
  d: { ref: string; phone: string },
): Promise<ReferralUse> {
  if (!referral) return { referrer: null, own: null };
  const own = await referralByPhone(store, d.phone);
  const found = REF_RE.test(d.ref) ? await store.getReferral(d.ref) : null;
  // No discount for using your own link.
  const referrer =
    found && digits(found.phone) !== digits(d.phone) ? found : null;
  if (referrer) {
    job.referralOff = percentOf(job.total, referral.friendPercent);
    job.referredBy = referrer.code;
    job.total -= job.referralOff;
  }
  if (own && own.credits > 0) {
    job.creditOff = percentOf(job.total, referral.referrerPercent);
    job.total -= job.creditOff;
    own.credits -= 1;
  }
  return { referrer, own };
}

/**
 * After a booking: credits the referrer, and saves the customer's own
 * record (new, or updated). Returns the customer's record for their link.
 */
export async function saveReferrals(
  store: Store,
  now: number,
  newCode: () => string,
  customer: { name: string; phone: string },
  use: ReferralUse,
): Promise<ReferralRecord | null> {
  if (!referral) return null;
  if (use.referrer) {
    use.referrer.credits += 1;
    use.referrer.friends += 1;
    use.referrer.lastActive = now;
    await store.putReferral(use.referrer);
  }
  const own: ReferralRecord = use.own
    ? { ...use.own, name: customer.name, lastActive: now }
    : {
        code: newCode(),
        name: customer.name,
        phone: customer.phone,
        credits: 0,
        friends: 0,
        lastActive: now,
        createdAt: now,
      };
  await store.putReferral(own);
  return own;
}

/**
 * A booking was cancelled: the referrer loses the credit it earned (if not
 * used yet), and a credit the customer used comes back to them.
 */
export async function undoReferrals(
  store: Store,
  job: JobDetails | undefined,
  phone: string,
): Promise<void> {
  if (!job) return;
  if (job.referredBy) {
    const r = await store.getReferral(job.referredBy);
    if (r && r.credits > 0) {
      r.credits -= 1;
      r.friends = Math.max(0, r.friends - 1);
      await store.putReferral(r);
    }
  }
  if (job.creditOff) {
    const own = await referralByPhone(store, phone);
    if (own) {
      own.credits += 1;
      await store.putReferral(own);
    }
  }
}

/** A customer with unused referral credits, for the owner page. */
export type OwnerReferral = {
  code: string;
  name: string;
  phone: string;
  credits: number;
  friends: number;
};

/** Customers with credits to use. Deletes records idle for a year. */
export async function ownerReferrals(
  store: Store,
  now: number,
): Promise<OwnerReferral[]> {
  const all = await store.listReferrals();
  const old = all.filter((r) => r.lastActive < now - REF_KEEP_DAYS * DAY);
  await Promise.all(old.map((r) => store.removeReferral(r.code)));
  return all
    .filter((r) => !old.includes(r) && r.credits > 0)
    .sort((a, b) => b.lastActive - a.lastActive)
    .map(({ code, name, phone, credits, friends }) => ({
      code,
      name,
      phone,
      credits,
      friends,
    }));
}

/** The owner used one credit on a job booked by phone. */
export async function ownerUseCredit(
  store: Store,
  code: string,
): Promise<{ ok: boolean }> {
  if (!REF_RE.test(code)) return { ok: false };
  const r = await store.getReferral(code);
  if (!r || r.credits < 1) return { ok: false };
  r.credits -= 1;
  await store.putReferral(r);
  return { ok: true };
}
