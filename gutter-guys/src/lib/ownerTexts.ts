import { business } from "@config/business";

/**
 * Ready-to-send texts and links for the owner page (/admin). Each opens the
 * owner's own messaging app with the words filled in; nothing is sent from
 * the website.
 */

/** "Sam" from "Sam Lee". */
export const firstName = (name: string): string =>
  name.trim().split(/\s+/)[0] ?? "";

/** "it's Jacob from Gutter Guys", or "it's Gutter Guys" with no founder set. */
function fromLine(): string {
  const owner = business.founder ? firstName(business.founder.name) : "";
  return owner
    ? `it's ${owner} from ${business.name}`
    : `it's ${business.name}`;
}

/** Phone number for tel: and sms: links: "+15105550100". */
export const telOf = (phone: string): string => {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `+1${digits}` : `+${digits}`;
};

/** An sms: link that opens a text to this number with the words filled in. */
export const smsHref = (phone: string, body: string): string =>
  `sms:${telOf(phone)}?&body=${encodeURIComponent(body)}`;

/**
 * The reminder to send a day or two before: when, what, and what to get
 * ready ("Please unlock any side gates...").
 */
export function reminderText(v: {
  name: string;
  /** "Sat, Dec 5" */
  day: string;
  /** "6:30 to 8:30 am" */
  when: string;
  /** "Gutter cleaning", or "quote visit". */
  job: string;
  prep?: string;
}): string {
  return [
    `Hi ${firstName(v.name)}, ${fromLine()}. A reminder that we are coming on ${v.day}, arriving ${v.when}, for your ${v.job.toLowerCase()}.`,
    v.prep ?? "",
    "Reply here if anything changes.",
  ]
    .filter(Boolean)
    .join(" ");
}

/** The text to send when leaving for the home. */
export const onMyWayText = (name: string): string =>
  `Hi ${firstName(name)}, ${fromLine()}. I'm on my way to you now. See you soon!`;

/**
 * For a customer who asked, when booking, for a text when the job is due
 * again. Easy to say no to, and nothing else is sent to them.
 */
export const dueAgainText = (v: {
  name: string;
  /** "Gutter cleaning" */
  job: string;
  /** The booking page for the job. */
  link: string;
}): string =>
  `Hi ${firstName(v.name)}, ${fromLine()}. You asked me to let you know when your ${v.job.toLowerCase()} is due again, and it's about that time. You can pick a day here: ${v.link} Or just reply and I'll set it up. If you'd rather not, no problem, I won't text again.`;

/**
 * "If you want this twice a year, each visit on a plan is 10% off, and you
 * can stop any time: <link>". Plans that cost the same per visit just offer
 * the schedule.
 */
export function planOfferLine(p: {
  /** "Twice a year" */
  label: string;
  factor: number;
  link: string;
}): string {
  const off = Math.round((1 - p.factor) * 100);
  const how = p.label.toLowerCase();
  return off > 0
    ? `If you want this ${how}, each visit on a plan is ${off}% off, and you can stop any time: ${p.link}`
    : `If you want this ${how}, I can come back on the same day each time: ${p.link}`;
}

/**
 * Sent when the job is finished: thanks, the total, how to pay (when set in
 * config), a plan for one-time jobs that have one, and the review link (when
 * set). Never offers anything for a review.
 */
export function jobDoneText(v: {
  name: string;
  total?: number;
  /** For a one-time job: the plan to offer and its booking link. */
  plan?: { label: string; factor: number; link: string };
}): string {
  return [
    `Hi ${firstName(v.name)}, ${fromLine()}. All done, thank you! I'll send your before and after photos.`,
    v.total ? `Your total is $${v.total.toLocaleString("en-US")}.` : "",
    business.paymentNote ? `You can pay by ${business.paymentNote}.` : "",
    v.plan ? planOfferLine(v.plan) : "",
    business.googleReviewUrl
      ? `If you were happy with the job, a quick Google review would help my small business a lot: ${business.googleReviewUrl}`
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** The review request, with the Google review link from config. */
export const reviewText = (name: string): string =>
  `Hi ${firstName(name)}, thank you for choosing ${business.name}! If you have a minute, a Google review would help a lot: ${business.googleReviewUrl}`;

/**
 * Google Maps directions from where you are through each stop in order.
 * Null for fewer than two stops (each stop already has its own Map link).
 * Google takes 10 stops at most, so only the first 10 are routed.
 */
export function routeUrl(addresses: string[]): string | null {
  const stops = addresses
    .map((a) => a.trim())
    .filter(Boolean)
    .slice(0, 10);
  if (stops.length < 2) return null;
  const destination = stops[stops.length - 1];
  const waypoints = stops.slice(0, -1);
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&waypoints=${encodeURIComponent(waypoints.join("|"))}&travelmode=driving`;
}
