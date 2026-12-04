/**
 * Pages for people who book for someone else's home or for a business:
 * real estate agents and sellers, landlords and property managers, and
 * shops with storefront glass. The page copy (title, answer) is in
 * pages.ts; this is the body.
 *
 * Uses only prices that are already in config/offers.ts. There are no
 * special agent, landlord or storefront prices: storefronts are quoted.
 */
import { business } from "@config/business";
import { offers } from "@config/offers";
import { quoteVisitsOnline } from "@/lib/bookingStatus";
import { formatClock } from "@/lib/booking";
import { ol, p, ul, type ContentSection } from "./types";

export type Audience = {
  /** Key of the page copy in `pages`. */
  key: "realEstate" | "propertyManagers" | "storefronts";
  /** Service slug for the main buttons. */
  service: string;
  sections: ContentSection[];
  /** Offers to show prices for, in this order. Empty: quoted only. */
  offers: string[];
  /** Questions from content/faq.ts, in this order. */
  faqIds: string[];
  cta: { heading: string; body: string };
};

const phone = business.phone.display;
const callOrText = business.phone.texts ? "call or text" : "call";
const online = quoteVisitsOnline();
const keepDays = business.booking?.keepDays ?? 30;
const firstStart = business.booking?.startTimes[0];
/** Ids of offers that exist, in the order given. */
const existing = (...ids: string[]) =>
  ids.filter((id) => offers.some((o) => o.id === id));
const remindable = offers.some((o) => o.remindMonths);

export const audiences: Audience[] = [
  {
    key: "realEstate",
    service: "window-cleaning",
    sections: [
      {
        heading: "What should be cleaned before a home is listed?",
        blocks: [
          p(
            "The outside is the first thing buyers see, in the listing photos and when they pull up. Here is what we can clean before a sale or a move-out:",
          ),
          ul(
            "Gutters cleaned and downspouts flushed. Inspectors look at gutters and downspouts as part of the roof and drainage, and overflowing gutters are easy to spot in the rain.",
            "Windows cleaned inside and out, with screens and tracks if you like, for brighter photos and clear views at showings.",
            "Siding, stucco and trim soft washed to lift dirt, mildew and cobwebs.",
            "Driveways and walkways pressure washed, with the grime washed out of the joints.",
            "The dryer vent cleared of lint, so the next owner starts with a clean duct.",
            "Trash cans washed inside and out, so the side yard does not smell at a showing.",
          ),
        ],
      },
      {
        heading: "Can the work be done if nobody is home?",
        blocks: [
          p(
            "Yes, empty homes are fine. When you book, use the notes to tell us how to get in: a lockbox code, a gate code, or where to find the side gate key. For outside work, an unlocked side gate is enough.",
          ),
          p(
            `Agents can book for a listing with their own name and phone, so we reach the right person on the day. We send photos when we finish, which you can pass on to your seller. Online bookings, notes and codes included, are deleted ${keepDays} days after the visit.`,
          ),
        ],
      },
      {
        heading: "When should it be booked?",
        blocks: [
          ul(
            "Windows and soft washing: a few days before the listing photos, so the glass and walls look clean in them.",
            "Gutters: before the inspection, and before the first big rain if the home goes on the market in fall or winter.",
            "Move-outs: after the moving truck has left, so boxes and furniture are not in the way.",
          ),
        ],
      },
    ],
    offers: existing(
      "window-cleaning",
      "gutter-cleaning",
      "house-soft-wash",
      "driveway-cleaning",
      "dryer-vent-cleaning",
      "trash-can-cleaning",
    ),
    faqIds: ["be-home", "book-online", "trip-fee", "save"],
    cta: {
      heading: "Listing soon? Book the clean",
      body: online
        ? "See your price and pick a day online, or call to plan several jobs for one visit."
        : `Call ${phone} to plan the work around your listing date.`,
    },
  },
  {
    key: "propertyManagers",
    service: "gutter-cleaning",
    sections: [
      {
        heading: "What does a rental need each year?",
        blocks: [
          ul(
            "Gutters cleaned once a year in late fall, before the winter storms, and again in spring for homes under big trees. Overflowing gutters can soak fascia, siding and foundations, and the repair bill goes to the owner.",
            "Dryer vents cleaned once a year. Lint in the duct is a fire risk, and in a rental it is easy for everyone to forget.",
            "Windows cleaned at turnover, so the home shows well to the next tenant.",
            "Trash cans washed and the yard tidied, at turnover or whenever they need it.",
          ),
        ],
      },
      {
        heading: "Do tenants need to be home?",
        blocks: [
          p(
            "No. For outside work, tenants only need to leave the side gate unlocked and keep pets inside. Put gate codes or how to get in in the booking notes.",
          ),
          p(
            "For work inside a unit, such as inside windows, California law requires landlords to give tenants reasonable written notice before entering (24 hours is presumed reasonable) and to enter during normal business hours unless the tenant agrees otherwise (Civil Code section 1954). Tell your tenant the day and the arrival window you booked.",
          ),
        ],
      },
      {
        heading: "Can I set up several homes or a regular schedule?",
        blocks: [
          p(
            `Each address is its own booking. ${online ? `Book each one online, or ${callOrText} ${phone} to set up several at once.` : `${callOrText[0].toUpperCase()}${callOrText.slice(1)} ${phone} to set up several at once.`}`,
          ),
          p(
            `Gutter cleaning, windows and dryer vents can repeat on a plan, which costs less per visit, and you can stop a plan at any time with no fee.${remindable ? " Or tick the box when you book to get a text when the job is due again." : ""}`,
          ),
        ],
      },
    ],
    offers: existing(
      "gutter-cleaning",
      "dryer-vent-cleaning",
      "window-cleaning",
      "trash-can-cleaning",
    ),
    faqIds: ["be-home", "how-often", "dryer-vent-signs", "save", "pay"],
    cta: {
      heading: "Keep your rentals ready for the rain",
      body: online
        ? "Book a home online and see the price first, or call to plan several homes at once."
        : `Call ${phone} to plan the work for your homes.`,
    },
  },
  {
    key: "storefronts",
    service: "window-cleaning",
    sections: [
      {
        heading: "What is included?",
        blocks: [
          ul(
            "The storefront windows and glass doors, outside, inside or both.",
            "Frames and sills wiped down.",
            "Photos when we finish, so you can see the work even if you were not there.",
          ),
        ],
      },
      {
        heading: "How is a storefront priced?",
        blocks: [
          p(
            "Storefronts vary a lot in size and height, so we price each one after seeing it. Send two or three photos of the front, or call, and tell us:",
          ),
          ol(
            "About how many panes of glass there are, and how high the top one is",
            "Inside, outside or both",
            "How often you want it done, for example every two weeks or once a month",
            "Any time it must be done by, such as before you open",
          ),
          p("We reply with a price per visit."),
        ],
      },
      ...(firstStart
        ? [
            {
              heading: "Can it be done before we open?",
              blocks: [
                p(
                  `Yes. Work can start as early as ${formatClock(firstStart)}, so the glass is clean before most shops open.`,
                ),
              ],
            },
          ]
        : []),
    ],
    offers: [],
    faqIds: ["quote", "areas", "pay"],
    cta: {
      heading: "Get a price for your storefront",
      body: `Send photos of your storefront, or ${callOrText} ${phone}, and we will reply with a price.`,
    },
  },
];

export function getAudience(key: Audience["key"]): Audience {
  const a = audiences.find((x) => x.key === key);
  if (!a) throw new Error(`No audience ${key}`);
  return a;
}
