/**
 * Frequently asked questions. Answers that depend on business facts (prices,
 * hours, license, insurance) are built from config/business.ts, and the
 * question is left out entirely when the fact is not set.
 */
import { business } from "@config/business";
import { enabledServices, handyman } from "@config/services";
import { counties } from "@config/areas";
import {
  formatList,
  formatMoney,
  guardStartingPrice,
  pricesVisible,
  rateLine,
  startingPrice,
} from "@/lib/format";
import { quoteVisitsOnline } from "@/lib/bookingStatus";
import { formatHours } from "@/lib/hours";
import { workPromiseFaq } from "@/lib/workPromise";
import { zoneMiles } from "@/lib/zipZones";
import { neighborDiscount, referral, tripFees } from "@config/offers";

export type FaqItem = {
  id: string;
  question: string;
  answer: string[];
};

const verb = business.phone.texts ? "Call or text" : "Call";
/** Customers book quote visits on the calendar (or try it in a preview). */
const visits = quoteVisitsOnline();
/** "two-hour" from the booking rules. */
const windowWords = (() => {
  const hours = (business.booking?.arrivalWindowMinutes ?? 120) / 60;
  return `${["", "one", "two", "three", "four"][hours] ?? hours}-hour`;
})();

export function getFaqs(): FaqItem[] {
  const items: (FaqItem | null)[] = [
    {
      id: "how-often",
      question: "How often should gutters be cleaned in the Bay Area?",
      answer: [
        "At least once a year for most homes, in late fall after the leaves drop and before the big winter storms. Homes under pines, oaks, redwoods or eucalyptus often need a second cleaning in late winter or spring, and homes near wildland benefit from one before fire season.",
      ],
    },
    costFaq(),
    {
      id: "areas",
      question: `Where does ${business.name} work?`,
      answer: [
        `${business.name} is based in ${business.baseCity} and works across the San Francisco Bay Area: ${formatList(
          counties.filter((c) => c.tier === "core").map((c) => c.name),
        )}.`,
        `We also serve nearby ${formatList(
          counties.filter((c) => c.tier === "nearby").map((c) => c.name),
        )}. Call ${business.phone.display} to check your street.`,
        ...(business.travelRadius
          ? [
              `In all, we work in cities within ${business.travelRadius}${
                business.alsoServes?.length
                  ? `, including ${formatList(business.alsoServes)}`
                  : ""
              }.`,
            ]
          : []),
      ],
    },
    {
      id: "services",
      question: `What services does ${business.name} offer?`,
      answer: [
        `${formatList(enabledServices.map((s) => s.name))}, for homes and businesses across the Bay Area.`,
        ...(handyman.enabled
          ? [
              `We also take on handyman work and other home care needs: ${formatList(handyman.groups.map((g) => g.name.toLowerCase()))}. Describe the job when you call or in the quote form, and we will tell you if it is something we do.`,
            ]
          : []),
      ],
    },
    {
      id: "best-time",
      question: "When is the best time to book a gutter cleaning?",
      answer: [
        "Late fall, after most of the leaves have dropped and before the biggest storms of December through February. Fall is when most people want their gutters cleaned, so booking early gives you more choice of dates. If the trees near you hold their leaves late, schedule after most have fallen.",
      ],
    },
    visits
      ? {
          id: "book-online",
          question: `Can I book ${business.name} online?`,
          answer: [
            `Yes. Pick the job on the booking page, enter a few details, and you see the price right away. Then choose a day and a ${windowWords} arrival window from the open times. Nothing is due when you book, and you can cancel with the link on your confirmation.`,
            `For a job that needs a look in person, homes within about ${zoneMiles[0]} miles of ${business.baseCity} can book a ${business.freeQuotes ? "free " : ""}quote visit instead.`,
          ],
        }
      : null,
    business.paymentMethods.length > 0
      ? {
          id: "pay",
          question: "How can I pay?",
          answer: [
            `${business.name} takes ${formatList(business.paymentMethods)}, or any other way that is easiest for you.${visits ? " Nothing is charged when you book online." : ""}`,
          ],
        }
      : null,
    {
      id: "be-home",
      question: "Do I need to be home?",
      answer: [
        "No. Most jobs are outside, so just leave any gates unlocked or add a gate code to your notes when you book. For work inside, such as dryer vents or inside windows, tell us in your notes how we can get in. We send you photos when we finish.",
      ],
    },
    {
      id: "quote",
      question: "How do I get a quote?",
      answer: [
        visits
          ? `For jobs with a set price, such as gutter cleaning, the booking page shows your price right away. For anything else, ${business.phone.texts ? `text photos to ${business.phone.display} or ` : ""}send them on the quote form, and we reply with a price.${business.freeQuotes ? " Quotes are free." : ""}`
          : `${business.freeQuotes ? "Quotes are free. " : ""}${verb} ${business.phone.display}, or fill out the quote form with your name, a phone number or email, your city and the service you need. Photos of your gutters help us give an accurate price.`,
      ],
    },
    visits && !business.phone.texts
      ? null
      : {
          id: "photos",
          question: "Can I send photos of my gutters?",
          answer: [
            visits
              ? `Yes. Text them to ${business.phone.display}, or add up to three on the quote form. Pictures taken from the ground showing the gutters, any sagging or leaks, and the trees over the roof help us understand the job before we arrive.`
              : "Yes. The quote form takes up to three photos. Pictures taken from the ground showing the gutters, any sagging or leaks, and the trees over the roof help us understand the job before we arrive.",
          ],
        },
    {
      id: "signs",
      question: "How do I know if my gutters are clogged?",
      answer: [
        "Look for water spilling over the edge during rain, plants growing in the gutter, sagging sections, downspouts that stay dry in a storm, stains on the siding below, and puddles or washed-out soil along the foundation.",
      ],
    },
    enabled("gutter-guard-installation")
      ? {
          id: "gutter-guards",
          question: "Do gutter guards mean I never have to clean my gutters?",
          answer: [
            "No. Gutter guards keep most leaves out, but fine needles, pollen and roof grit still build up on top or slip through. Guarded gutters still need a check and a brush-off about once a year, and a full cleaning when water stops flowing freely.",
          ],
        }
      : null,
    guardCostFaq(),
    pricesVisible()
      ? {
          id: "trip-fee",
          question: "Is there a trip fee?",
          answer: [
            `Not within ${zoneMiles[0]} miles of ${business.baseCity}, measured in a straight line to your ZIP code. Farther out, the fee is ${([2, 3, 4] as const).map((z) => `${formatMoney(tripFees[z])} up to ${zoneMiles[z - 1]} miles`).join(", ")}, charged once per visit. ${visits ? "The booking page adds it to your price for you." : "We include it in your quote."}`,
          ],
        }
      : null,
    visits && pricesVisible()
      ? {
          id: "save",
          question: "Are there plans or discounts?",
          answer: [
            `Yes. Repeat plans cost less per visit, such as gutter cleaning twice a year or trash cans every 4 weeks, and you can stop a plan any time with the link on your confirmation. Plans that come more often than twice a year are for homes within ${zoneMiles[0]} miles of ${business.baseCity}. The rainy-season package bundles a gutter cleaning with downspout flushing and roof-edge debris removal for less.${neighborDiscount > 0 ? ` When a neighbor in your ZIP code books the same day with your link, you each get ${formatMoney(neighborDiscount)} off.` : ""}${referral ? ` A friend who books with your referral link gets ${referral.friendPercent}% off, and you get ${referral.referrerPercent}% off your next job.` : ""}`,
          ],
        }
      : null,
    enabled("downspout-flushing")
      ? {
          id: "downspout-flushing",
          question: "What is downspout flushing?",
          answer: [
            "It means running water through each downspout to find and clear clogs, which usually form at the elbows where the pipe bends. A blocked downspout makes even a clean gutter overflow, so flushing is often done right after a gutter cleaning.",
          ],
        }
      : null,
    enabled("dryer-vent-cleaning")
      ? {
          id: "dryer-vent-signs",
          question: "How do I know if my dryer vent is clogged?",
          answer: [
            "Loads take longer to dry, clothes come out hot but damp, the dryer or laundry room gets very hot, or lint gathers around the vent outside. A burning smell is a reason to stop using the dryer until the vent is checked. Most homes should have the vent cleaned about once a year.",
          ],
        }
      : null,
    enabled("soft-washing")
      ? {
          id: "soft-washing-plants",
          question: "Will soft washing hurt my plants?",
          answer: [
            "Plants near the house are wetted before washing and rinsed after, which keeps the cleaning solution from soaking in. Tell us about any plants you are worried about, like vegetable beds or young shrubs, and we will cover them or work around them.",
          ],
        }
      : null,
    enabled("window-cleaning")
      ? {
          id: "window-how-often",
          question: "How often should windows be cleaned in the Bay Area?",
          answer: [
            "Twice a year suits most homes: in spring, once the rains and the worst of the pollen are over, and in early fall, before the holidays and the first storms. Homes near the bay, busy roads, construction or big trees may want the outside done every three months. Inside glass usually needs it once a year.",
          ],
        }
      : null,
    enabled("solar-panel-cleaning")
      ? {
          id: "solar-how-often",
          question: "How often should solar panels be cleaned in the Bay Area?",
          answer: [
            "Once or twice a year for most homes: in late spring after pollen season, and in late summer or early fall after the long dry season, before the rains. Homes near freeways, farms, construction or big trees may need it more often.",
          ],
        }
      : null,
    enabled("driveway-and-concrete-cleaning")
      ? {
          id: "driveway-how-often",
          question: "How often should a driveway be pressure washed?",
          answer: [
            "About once a year for most Bay Area driveways, often in spring after the rainy season leaves moss and grime behind. Shady spots, areas under trees and places where cars drip oil may need it more often. Sealing after a cleaning helps it stay clean longer.",
          ],
        }
      : null,
    enabled("yard-care-and-landscaping")
      ? {
          id: "yard-waste",
          question: "What happens to the leaves and clippings?",
          answer: [
            "Your choice. We can mulch leaves into the lawn, bag everything for your green waste cart, or haul it away. Tell us what you prefer when you book.",
          ],
        }
      : null,
    {
      id: "if-not-cleaned",
      question: "What happens if gutters are not cleaned?",
      answer: [
        "Water spills over the edge instead of reaching the downspouts. Over a wet winter that can rot fascia boards, damage siding, wash soil away from the foundation and let water into crawl spaces. Heavy, waterlogged gutters can also sag and pull away from the house.",
      ],
    },
    {
      id: "diy",
      question: "Is it safe to clean my own gutters?",
      answer: [
        "On a single-story home with a sturdy ladder on firm, level ground, many people do. Avoid ladders in rain or wind, never lean a ladder on the gutter, and get help for second-story homes, steep roofs and hillside lots. Ladder falls are a common cause of serious injuries at home.",
      ],
    },
    business.hours && business.hours.length > 0
      ? {
          id: "hours",
          question: "What are your hours?",
          answer: [
            `${formatHours(business.hours)}. Call ${business.phone.display}.`,
          ],
        }
      : null,
    promiseFaq(),
    licenseFaq(),
  ];
  return items.filter((i): i is FaqItem => i !== null);
}

export function getFaqsById(ids: string[]): FaqItem[] {
  const all = getFaqs();
  return ids
    .map((id) => all.find((f) => f.id === id))
    .filter((f): f is FaqItem => Boolean(f));
}

function enabled(slug: string): boolean {
  return enabledServices.some((s) => s.slug === slug);
}

/** Only when gutter guards are offered and priced on the site. */
function guardCostFaq(): FaqItem | null {
  const from = guardStartingPrice();
  const guards = business.pricing.guards;
  if (from === null || !guards) return null;
  return {
    id: "guard-cost",
    question: "How much do gutter guards cost?",
    answer: [
      `Gutter guards with ${business.name} start at ${formatMoney(from)}, with the gutters cleaned before they go on. Like a cleaning, they are priced by the size of your home: ${rateLine(guards.perSqFt)}. We confirm the guard type and exact price before any work starts.`,
    ],
  };
}

function costFaq(): FaqItem {
  const base = visits
    ? "We price gutter cleaning by the size of your home in square feet and how many stories it has, plus any extras you pick, such as downspout flushing."
    : "We price gutter cleaning by the size of your home in square feet and how many stories it has. Heavy debris and hard-to-reach gutters can add to that.";
  if (pricesVisible()) {
    const from = startingPrice();
    return {
      id: "cost",
      question: "How much does gutter cleaning cost?",
      answer: [
        `${base} Gutter cleaning starts at ${formatMoney(from)}. ${visits ? "The booking page shows the exact price for your home before you book." : "Request a quote for the exact price for your home."}`,
      ],
    };
  }
  return {
    id: "cost",
    question: "How much does gutter cleaning cost?",
    answer: [
      `${base} ${visits ? `See your price on the booking page or call ${business.phone.display}, and you know the price before any work starts.` : `Call ${business.phone.display} or request a quote, and we will give you a price before any work starts.`}`,
    ],
  };
}

/** Only when the owner has approved a promise in config/business.ts. */
function promiseFaq(): FaqItem | null {
  const f = workPromiseFaq();
  return f
    ? { id: "work-promise", question: f.question, answer: [f.answer] }
    : null;
}

/** Asks only about what is filled in, so an empty license is never raised. */
function licenseFaq(): FaqItem | null {
  const { license, insurance } = business;
  if (!license && !insurance) return null;
  const parts: string[] = [];
  if (license)
    parts.push(
      `${business.name} holds ${license.label} number ${license.number}.`,
    );
  if (insurance) parts.push(insurance.detail);
  const question =
    license && insurance
      ? "What license and insurance do you carry?"
      : license
        ? `What license does ${business.name} hold?`
        : `What insurance does ${business.name} carry?`;
  return { id: "license", question, answer: parts };
}
