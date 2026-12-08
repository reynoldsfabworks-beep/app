/**
 * Business facts: the single source of truth for every page, the header and
 * footer, structured data (JSON-LD), llms.txt and the quote form.
 *
 * RULES
 * - Only put facts here that are true and that you can back up.
 * - Anything left `undefined` or empty is hidden on the site automatically.
 * - Lines marked TODO(owner) are waiting on you. See TODO.md.
 * - Never add reviews, ratings, license numbers, awards, years in business or
 *   prices that are not real.
 */

export type DayOfWeek =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export type OpeningHours = {
  days: DayOfWeek[];
  /** 24h "HH:MM" */
  opens: string;
  closes: string;
};

export type Review = {
  author: string;
  /** 1-5. Only real reviews you can point to. */
  rating: number;
  body: string;
  /** ISO date, e.g. "2026-10-14" */
  date: string;
  /** Where the review was posted, e.g. "Google". */
  source?: string;
};

export type PriceRange = [min: number, max: number];

export type Business = {
  /** Brand name. Always shown with the base city to tell us apart from similar names. */
  name: string;
  /** Registered legal name. Used in structured data and on /about. */
  legalName?: string;
  /** City the business is based in (no street address is ever shown). */
  baseCity: string;
  state: string;
  /** Region used in copy, e.g. "San Francisco Bay Area". */
  region: string;
  tagline: string;
  /** `texts`: customers can also text this number. */
  phone: { display: string; e164: string; texts?: boolean };
  /**
   * How far you travel, finishing the sentence "We work in cities within
   * ...". Shown on the service area pages, in the FAQ and in the footer.
   */
  travelRadius?: string;
  /** Places inside that radius that have no page of their own, named as examples. */
  alsoServes?: string[];
  booking?: Booking;
  /** True when quotes cost nothing. Adds "free" to quote buttons and copy. */
  freeQuotes?: boolean;
  email?: string;
  hours?: OpeningHours[];
  license?: { label: string; number: string; verifyUrl?: string };
  /** Insurance, only with proof. `short` shows in the trust strip; `detail` answers the FAQ. */
  insurance?: { short: string; detail: string };
  /**
   * A promise about the work, only once the owner has approved the exact
   * wording. `short` shows in the trust strip and next to prices; `detail`
   * is the full promise, shown in the FAQ, on the service pages it covers,
   * in the booking form and in the terms. `services` lists the service slugs
   * it covers. Leave undefined and nothing about a guarantee shows anywhere.
   */
  guarantee?: { short: string; detail: string; services: string[] };
  /** Year the business started. Years in business are shown only if this is set. */
  foundedYear?: number;
  /** The person who started the business. Shown on /about, in llms.txt and in the structured data. */
  founder?: {
    name: string;
    title: string;
    /** Finishes the sentence "<name> started it ...". */
    reason: string;
  };
  /** A few short paragraphs for /about. Hidden when empty. */
  aboutStory?: string[];
  /** True when the owner does every job personally, with no crew. */
  ownerOperated?: boolean;
  /** Promises you are willing to keep on every job, e.g. { title: "We call ahead", body: "..." }. Hidden when empty. */
  commitments?: { title: string; body: string }[];
  /** Profile links. Empty strings are ignored. */
  profiles: {
    googleBusinessProfile: string;
    yelp: string;
    facebook: string;
    instagram: string;
    nextdoor: string;
    angi: string;
  };
  /**
   * Link that opens your Google "write a review" box. While empty, the
   * "Leave a Google review" buttons open /review, a short page that says
   * reviews open soon; once set, they and /review go straight to Google.
   */
  googleReviewUrl: string;
  /**
   * How customers can pay, for the "Job done" text on the owner page, e.g.
   * "Zelle or Venmo to (510) 371-4872, or cash". Empty leaves it out.
   */
  paymentNote: string;
  /**
   * Ways customers can pay, for the "How can I pay?" question and search
   * engines, written as they read mid-sentence ("cash", "Zelle"). Empty
   * hides both.
   */
  paymentMethods: string[];
  /** True when you are NOT licensed by the CSLB, so the site states it (Cal. Bus. & Prof. Code 7027.2). */
  notLicensedDisclosure: boolean;
  reviews: Review[];
  /**
   * Final logo files in /public/brand. When set, they replace the built-in
   * SVG logo. Paths start with "/brand/".
   */
  logoFiles: {
    /** Full logo for dark backgrounds (header, footer). */
    onDark?: { src: string; width: number; height: number };
    /** Full logo for light backgrounds. */
    onLight?: { src: string; width: number; height: number };
    /** Square logo (at least 512 x 512 PNG) for structured data. */
    square?: string;
  };
  pricing: Pricing;
};

/**
 * Prices for /pricing and structured data. The exact price is still
 * confirmed at the free quote visit.
 *
 * `published: false` keeps every number off the live (production) site;
 * local and preview builds then show them with a "placeholder prices" label.
 * `published: true` shows them everywhere.
 */
/**
 * Free quote visits booked online. Bookings are kept in the site's own
 * calendar (a small database) and emailed to you; see docs/BOOKING_SETUP.md.
 */
export type Booking = {
  /**
   * Turn online booking on. It only goes live once the booking database,
   * the owner password and email are set up in Vercel.
   */
  enabled: boolean;
  /** IANA time zone for all booking times. */
  timeZone: string;
  /** Days people can book. */
  days: DayOfWeek[];
  /** Arrival window start times, local "HH:MM". */
  startTimes: string[];
  /** Length of each arrival window in minutes (8:00 + 120 = "8 to 10 am"). */
  arrivalWindowMinutes: number;
  /** How long a quote visit takes at the home. */
  visitMinutes: number;
  /** Travel time kept free after each visit, before the next can start. */
  bufferMinutes: number;
  /** Earliest booking, in hours from now. */
  minNoticeHours: number;
  /** How many days ahead people can book. */
  maxDaysAhead: number;
  /** Days a booking's details are kept after the visit, then deleted automatically. */
  keepDays: number;
};

export type Pricing = {
  published: boolean;
  /** Smallest total for any job. */
  minimumJob: number;
  /** Gutter cleaning price per square foot of the home's living area, by number of stories. */
  perSqFt: Record<1 | 2 | 3, number>;
  /** Home size brackets in square feet, for people who don't know their exact size. */
  homeSizes: { id: string; label: string; sqft: PriceRange }[];
  /** Extras priced on top of a cleaning, keyed by service slug. */
  addOns: Record<
    string,
    {
      label: string;
      unit: "home" | "downspout";
      /** Exact price per home or per downspout. */
      price: number;
      defaultQty?: number;
    }
  >;
  /**
   * Gutter guard installation, priced per square foot of the home's living
   * area like a cleaning. The price includes cleaning the gutters first.
   * Leave out to quote guards only at the visit.
   */
  guards?: {
    perSqFt: Record<1 | 2 | 3, number>;
    /** Smallest total for a guard job. */
    minimumJob: number;
    /** What the price covers, shown under the guard price table. */
    note?: string;
  };
  /** Services priced only after seeing the home or photos. */
  quotedOnSite: string[];
};

/**
 * Jacob's re-clean promise. Used in `commitments` and `guarantee`. Was 3
 * days; Jacob asked for a longer one on Dec 4, 2026, and 30 days matches
 * the best local competitors. It covers anything missed, not new debris
 * that falls after the cleaning.
 */
const reClean = {
  title: "Missed something? We come back",
  body: "If we miss something, tell us within 30 days of the cleaning and we will come back and re-clean it at no extra charge.",
};

export const business: Business = {
  name: "Gutter Guys",

  // Jacob (Dec 4, 2026): the name on the LLC filing. The site shows
  // "Reynolds Fabworks LLC, doing business as Gutter Guys".
  legalName: "Reynolds Fabworks LLC",

  // Jacob confirmed Newark (Dec 4, 2026). Used in the structured data, the
  // footer, llms.txt and lower on the home page; titles and the home H1 say
  // "Bay Area" instead.
  baseCity: "Newark",
  state: "CA",
  region: "San Francisco Bay Area",
  tagline: "Gutter cleaning & home care needs",

  phone: {
    display: "(510) 371-4872",
    e164: "+15103714872",
    texts: true,
  },

  // Jacob: all cities within a 2.5-hour drive of Newark (Dec 2026).
  travelRadius: "about a 2½-hour drive of Newark",
  // Examples inside that drive that have no page of their own yet.
  alsoServes: [
    "Merced",
    "Roseville",
    "Auburn",
    "El Dorado Hills",
    "Placerville",
    "Jackson",
    "Sonora",
    "Yuba City",
  ],
  // Jacob confirmed quotes are free (Dec 4, 2026).
  freeQuotes: true,

  // Jacob (Dec 2026): customers book a day and time for a free quote visit
  // on the site's own calendar, and he gets an email for each one. Block
  // time off on the owner page (/admin). Hours confirmed by Jacob.
  booking: {
    enabled: true,
    timeZone: "America/Los_Angeles",
    days: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ],
    // First light to evening: arrival windows start every hour from 6:30 am,
    // the last at 3:30 pm (Jacob, Dec 4, 2026). Jobs booked online must also
    // finish by `jobsDoneBy` (6 pm) in config/offers.ts.
    startTimes: [
      "06:30",
      "07:30",
      "08:30",
      "09:30",
      "10:30",
      "11:30",
      "12:30",
      "13:30",
      "14:30",
      "15:30",
    ],
    arrivalWindowMinutes: 120,
    visitMinutes: 30,
    bufferMinutes: 60,
    minNoticeHours: 24,
    maxDaysAhead: 45,
    keepDays: 30,
  },

  // Jacob switched to this address on Dec 5, 2026 (was thegutterguys@gmail.com).
  email: "thegutterguys2026@gmail.com",

  // Open 24 hours: Jacob takes calls and texts any time. Shown as
  // "Open 24 hours, 7 days a week".
  hours: [
    {
      days: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "00:00",
      closes: "23:59",
    },
  ],

  // No CSLB license. Jacob chose (Dec 2026) not to mention license status on
  // the site, so this stays empty and notLicensedDisclosure stays false.
  // See docs/LEGAL_REVIEW.md section 1 before changing either.
  license: undefined,

  // General liability policy (Jacob, Dec 2026). Keep in line with the policy.
  insurance: {
    short: "Liability insured, $1M per occurrence",
    detail:
      "We carry general liability insurance: $1,000,000 per occurrence and a $2,000,000 annual aggregate. Ask if you would like a copy of the certificate of insurance.",
  },

  // Jacob's re-clean promise (approved Dec 2026, also in `commitments`),
  // shown next to prices, in the booking form, the FAQ and the terms for
  // the cleaning services below. Most top-rated local competitors promise
  // a longer window, such as 30 days (docs/COMPETITORS.md). To change it,
  // edit `reClean` near the top of this file.
  guarantee: {
    short: reClean.title,
    detail: reClean.body,
    services: [
      "gutter-cleaning",
      "window-cleaning",
      "downspout-flushing",
      "roof-edge-debris-removal",
      "dryer-vent-cleaning",
      "soft-washing",
      "solar-panel-cleaning",
      "driveway-and-concrete-cleaning",
    ],
  },

  foundedYear: 2024,

  founder: {
    name: "Jacob Reynolds",
    title: "Founder and owner",
    reason:
      "to offer affordable gutter cleaning and home repairs, and to give back to the community",
  },

  // Written from what Jacob told us. Edit freely; keep it true.
  aboutStory: [
    "I'm Jacob Reynolds, and I started Gutter Guys in 2024 to give homeowners affordable gutter cleaning and affordable home maintenance and repairs.",
    "Gutter Guys is just me, so the person you talk to on the phone is the same person who shows up and does the job.",
    "Gutter Guys is also my way of giving back. Through donations and charity, I want the business to support the community it works in, and to help people who are down on their luck find work.",
  ],

  // Jacob's own promises (Dec 2026). Shown on the About page. Only list what
  // happens on every job.
  // Jacob works alone (Dec 2026).
  ownerOperated: true,
  commitments: [
    {
      title: "A price before we start",
      body: "You get the price before any work begins, and you decide whether to go ahead.",
    },
    {
      title: "Photos when we finish",
      body: "We send you photos after the job so you can see the work.",
    },
    {
      title: "An arrival window",
      body: "We give you a time window for the visit, and you can call or text any time.",
    },
    {
      title: "Debris hauled away",
      body: "We take the debris from the job with us.",
    },
    reClean,
  ],

  // Google: Jacob's share link (Dec 8, 2026). It points to the profile
  // itself, so it keeps working after a name change.
  // TODO(owner): paste the others once they exist.
  profiles: {
    googleBusinessProfile: "https://maps.app.goo.gl/bfyS3MpEuxV9Ltxu5",
    yelp: "",
    facebook: "",
    instagram: "",
    nextdoor: "",
    angi: "",
  },

  // TODO(owner): the "Write a review" link from your Google Business Profile
  // (in the profile, choose "Ask for reviews" and copy the link). Jacob
  // (Dec 8, 2026): show the review buttons now, link them once Google has
  // verified the profile.
  googleReviewUrl: "",

  // Jacob (Dec 4, 2026): "I take any and all payment methods." The "Job
  // done" text on /admin says "You can pay by <this>."
  paymentNote:
    "cash, check, card, Zelle, Venmo, Cash App, PayPal or any other way that's easiest for you",
  paymentMethods: [
    "cash",
    "checks",
    "credit and debit cards",
    "Zelle",
    "Venmo",
    "Cash App",
    "PayPal",
    "Apple Pay",
  ],

  // Set to true to show "Gutter Guys is not licensed by the California
  // Contractors State License Board." Off by Jacob's choice (Dec 2026); see
  // docs/LEGAL_REVIEW.md section 1 for what that means for repair and
  // handyman ads.
  notLicensedDisclosure: false,

  // TODO(owner): real customer reviews only, copied from where they were posted.
  reviews: [],

  // TODO(owner, optional): final logo files in /public/brand.
  logoFiles: {},

  // Jacob prices by the square foot of the home. Rates set Dec 4, 2026 from
  // Bay Area price research; change any number and redeploy. Set
  // `published: false` to take every price off the live site.
  pricing: {
    published: true,
    minimumJob: 150,
    // Gutter cleaning, dollars per sq ft of the home, by stories.
    perSqFt: {
      1: 0.11,
      2: 0.13,
      3: 0.16,
    },
    homeSizes: [
      { id: "small", label: "Under 1,500 sq ft", sqft: [1000, 1500] },
      { id: "medium", label: "1,500 to 2,500 sq ft", sqft: [1500, 2500] },
      { id: "large", label: "2,500 to 3,500 sq ft", sqft: [2500, 3500] },
      { id: "xl", label: "Over 3,500 sq ft", sqft: [3500, 4500] },
    ],
    addOns: {
      "downspout-flushing": {
        label: "Downspout flushing",
        unit: "downspout",
        price: 15,
        defaultQty: 4,
      },
      "roof-edge-debris-removal": {
        label: "Roof-edge debris removal",
        unit: "home",
        price: 75,
      },
    },
    // Gutter guards, dollars per sq ft of the home, by stories. About $8.50
    // per foot of gutter on a typical home, cleaning included.
    guards: {
      perSqFt: {
        1: 0.85,
        2: 1.0,
        3: 1.2,
      },
      minimumJob: 400,
      note: "Includes cleaning the gutters first. Prices are for standard screen or mesh guards. We choose the type with you before any work starts.",
    },
    // Priced after seeing the job, in photos or in person.
    // Services with a set price are in config/offers.ts instead.
    quotedOnSite: [
      "gutter-repair",
      "permanent-lighting-installation",
      "gate-and-garage-door-repair",
      "mailbox-repair-and-replacement",
      "welding-repairs",
      "stump-grinding",
      "junk-removal",
    ],
  },
};
