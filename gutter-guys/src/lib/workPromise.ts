import { business } from "@config/business";

/**
 * The owner-approved guarantee from config/business.ts, the only place the
 * site may promise anything about the work. Page copy never says it in its
 * own words (tests/content.test.ts checks), so nothing shows until the
 * owner fills in `guarantee`.
 */
export type WorkPromise = { short: string; detail: string; services: string[] };

/** The promise, or undefined. With `service`, only if it covers that service. */
export function workPromise(service?: string): WorkPromise | undefined {
  const g = business.guarantee;
  if (!g) return undefined;
  if (service && !g.services.includes(service)) return undefined;
  return g;
}

/** FAQ question and answer, or null when there is no promise. */
export function workPromiseFaq(): { question: string; answer: string } | null {
  const g = workPromise();
  if (!g) return null;
  return {
    question: `Does ${business.name} guarantee its work?`,
    answer: g.detail,
  };
}

/** The terms of use paragraph on what covers the work itself. */
export function workTermsText(): string {
  const base =
    "The work we do at your home is covered by the quote or agreement we make with you for that job, including what is included, the price and how payment works.";
  const g = workPromise();
  if (!g)
    return `${base} Any guarantee or warranty applies only if it is written in that agreement. Nothing on this website is a guarantee.`;
  return `${base} We also keep this promise: ${g.detail} Any other guarantee or warranty applies only if it is written in that agreement.`;
}
