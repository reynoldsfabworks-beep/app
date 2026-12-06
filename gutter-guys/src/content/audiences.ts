/**
 * Pages for people who book for someone else's home or for a business:
 * real estate agents, sellers, buyers and flippers; landlords and property
 * managers; shops with storefront glass; and HOAs and apartment complexes.
 * The page copy (title, answer) is in pages.ts; this is the body.
 *
 * Uses only prices that are already in config/offers.ts. There are no
 * special agent, landlord, storefront or HOA prices: storefronts and HOAs
 * are quoted.
 */
import { business } from "@config/business";
import { offers } from "@config/offers";
import { quoteVisitsOnline } from "@/lib/bookingStatus";
import { formatClock } from "@/lib/booking";
import { ol, p, ul, type ContentSection } from "./types";

export type Audience = {
  /** Key of the page copy in `pages`. */
  key: "realEstate" | "propertyManagers" | "storefronts" | "communities";
  /** Service slug for the main buttons. */
  service: string;
  sections: ContentSection[];
  /** Offers to show prices for, in this order. Empty for quoted pages. */
  offers: string[];
  /**
   * Quoted pages: the photo form's `source` (marks the owner's email) and
   * wording. Their buttons lead to the form instead of to home booking.
   */
  quote?: { source: string; heading: string; intro: string; button: string };
  /** Questions from content/faq.ts, in this order. */
  faqIds: string[];
  /** Service pages to link to (slugs), shown when the service is on. */
  seeAlso?: string[];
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
const hasMoveIn = offers.some((o) => o.id === "move-in-special");
/** Wash water from trash areas: where it goes, before any price. */
export const washWater =
  "Wash water from trash areas is dirty, so it must never reach a storm drain. Before we quote, we look at where the area drains and plan how the water is blocked and collected, and the quote says how.";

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
            "Move-ins: before the furniture arrives, so the windows and tracks are easy to reach.",
          ),
        ],
      },
      {
        heading: "Just bought a home? Get it all done at once",
        blocks: [
          p(
            "New owners often want a fresh start before they settle in. The move-in special does it in one visit: the gutters, 20 windows inside and out, the dryer vent, a two-car driveway and 3 trash cans, for less than booking each job on its own. A housewarming gift from an agent can be booked the same way, or give the buyers a gift certificate to use whenever they like.",
          ),
          p(
            `${online ? "Book the move-in special online to see your price, or " : ""}${online ? callOrText : `${callOrText[0].toUpperCase()}${callOrText.slice(1)}`} ${phone} with the address and anything else you need, and we plan it all for as few trips as possible.`,
          ),
        ],
      },
      {
        heading: "Flipping or renting out a home?",
        blocks: [
          p(
            "Investors and flippers can book the outside clean between the last of the work and the listing photos: gutters, windows, soft washing, driveways, yard cleanup and haul-away of yard waste. Leave the lockbox code in the notes, and we send photos when we finish, so you do not need to drive over.",
          ),
          p(
            "If you buy and sell often, tell us. Each home is booked on its own, and we keep your notes and preferences in mind for the next one.",
          ),
        ],
      },
    ],
    offers: existing(
      "move-in-special",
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
      ...(hasMoveIn
        ? [
            {
              heading: "Turning over a rental?",
              blocks: [
                p(
                  "Between tenants, the move-in special gets the outside and the windows ready in one visit: the gutters, 20 windows inside and out, the dryer vent, a two-car driveway and 3 trash cans, for less than booking each job on its own. Book it for the address and put the move-out date and how to get in in the notes.",
                ),
              ],
            },
          ]
        : []),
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
          p(
            "For an apartment complex, an HOA or a portfolio of homes, we can price a yearly schedule for all of it instead, with a written price per visit for each job.",
          ),
        ],
      },
    ],
    offers: existing(
      "gutter-cleaning",
      "dryer-vent-cleaning",
      "window-cleaning",
      "trash-can-cleaning",
      "move-in-special",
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
    seeAlso: ["window-cleaning", "dumpster-area-cleaning"],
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
      {
        heading: "Can you wash the dumpster area too?",
        blocks: [
          p(
            "Yes. For restaurants, cafes and shops, we can pressure wash the trash enclosure or dumpster area and the ground around it, with the windows or on its own, every month or as often as it needs. Send a photo of the area with your storefront photos.",
          ),
          p(washWater),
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
    quote: {
      source: "storefront",
      heading: "Send photos of your storefront",
      intro:
        "A city or ZIP code is enough for the location. Add up to three photos of the front and any notes in the message.",
      button: "Send photos for a price",
    },
    faqIds: ["quote", "areas", "pay"],
    cta: {
      heading: "Get a price for your storefront",
      body: `Send photos of your storefront, or ${callOrText} ${phone}, and we will reply with a price.`,
    },
  },
  {
    key: "communities",
    seeAlso: [
      "gutter-cleaning",
      "window-cleaning",
      "dumpster-area-cleaning",
      "dryer-vent-cleaning",
      "soft-washing",
      "driveway-and-concrete-cleaning",
    ],
    service: "gutter-cleaning",
    sections: [
      {
        heading: "What can be on the schedule?",
        blocks: [
          ul(
            "Gutters and downspouts on every building, before the rains, and again in spring where big trees drop a lot.",
            "Windows in lobbies, clubhouses, leasing offices and other common areas, and ground-floor glass.",
            "Walkways, stairs, breezeways, entries and pool areas pressure washed.",
            "Trash enclosures and bin areas washed, and the bins themselves cleaned and deodorized.",
            "Dryer vents for each unit, building by building, so lint does not build up anywhere.",
            "Siding, stucco, trim and fences soft washed to lift dirt, mildew and cobwebs.",
          ),
        ],
      },
      {
        heading: "Where does the wash water from trash areas go?",
        blocks: [p(washWater)],
      },
      {
        heading: "How does a service contract work?",
        blocks: [
          ol(
            "Tell us about the property: how many buildings and stories, which jobs and how often. Photos help.",
            "We look at the property, in person or from photos, and send a written price per visit for each job, with a yearly schedule.",
            "Once you approve it, every visit goes on our calendar. We agree on days and hours that suit residents, parking and quiet times.",
            "After each visit, we send photos, so the board or the office can see the work without a site visit.",
          ),
        ],
      },
      {
        heading: "Who is this for?",
        blocks: [
          ul(
            "HOA boards and community managers",
            "Apartment complexes and their property managers and maintenance supervisors",
            "Owners and managers of several rental homes, duplexes or small buildings",
            "Office parks and small commercial buildings with gutters, glass and walkways",
          ),
        ],
      },
      ...(business.insurance
        ? [
            {
              heading: "What insurance do you carry?",
              blocks: [
                p(business.insurance.detail),
                p(
                  "If your HOA or management company needs to be named on the certificate, tell us the exact name to list, and we will ask our insurer.",
                ),
              ],
            },
          ]
        : []),
      {
        heading: "What do you need from the property?",
        blocks: [
          ul(
            "One contact for the day, by phone or text",
            "Gate, garage or building access codes, sent before the visit",
            "Somewhere to park the truck near the work",
            "An outside water spigot for washing jobs",
            "Notice to residents when we need to reach balconies, patios or dryer vents inside units. For rentals, California law requires written notice before a landlord enters a unit (Civil Code section 1954).",
          ),
        ],
      },
    ],
    offers: [],
    quote: {
      source: "community",
      heading: "Tell us about your property",
      intro:
        "A city or ZIP code is enough for the location. Add a few photos and what you want done, and we reply with a price per visit and a schedule.",
      button: "Ask for a contract price",
    },
    faqIds: ["quote", "areas", "pay"],
    cta: {
      heading: "Get a price for your property",
      body: `Send photos and what you want done, or ${callOrText} ${phone}. We reply with a price per visit and a yearly schedule.`,
    },
  },
];

export function getAudience(key: Audience["key"]): Audience {
  const a = audiences.find((x) => x.key === key);
  if (!a) throw new Error(`No audience ${key}`);
  return a;
}
