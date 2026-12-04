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
  /** Link that opens your Google "write a review" box. Empty hides the review buttons. */
  googleReviewUrl: string;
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
 * Price ranges for /pricing and structured data. Quotes happen at a visit,
 * so prices stay off the site unless you choose to publish them.
 *
 * `published: false` keeps every number off the live (production) site.
 * Local and preview builds show them with a "placeholder prices" label so you
 * can check the tools. Replace the numbers, then set `published: true`.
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
  /** Services priced only after seeing the home or photos. */
  quotedOnSite: string[];
};

export const business: Business = {
  name: "Gutter Guys",

  // Jacob: the business is an LLC (Dec 2026). TODO(owner): confirm this is
  // the exact name on the Secretary of State filing.
  legalName: "Gutter Guys LLC",

  // TODO(owner): confirm the city you are based in. Used in titles, H1s and
  // structured data as "Gutter Guys, <city> gutter cleaning".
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
    startTimes: ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00"],
    arrivalWindowMinutes: 120,
    visitMinutes: 30,
    bufferMinutes: 60,
    minNoticeHours: 24,
    maxDaysAhead: 45,
    keepDays: 30,
  },

  email: "thegutterguys@gmail.com",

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
      title: "An arrival window",
      body: "We give you a time window for the visit, and you can call or text any time.",
    },
    {
      title: "Debris hauled away",
      body: "We take the debris from the job with us.",
    },
    {
      title: "Photos when we finish",
      body: "We send you photos after the job so you can see the work.",
    },
    {
      title: "Missed something? We come back",
      body: "If we miss something, tell us within 3 days of the cleaning and we will come back and re-clean it at no extra charge.",
    },
  ],

  // TODO(owner): paste your profile URLs once they exist.
  profiles: {
    googleBusinessProfile: "",
    yelp: "",
    facebook: "",
    instagram: "",
    nextdoor: "",
    angi: "",
  },

  // TODO(owner): the "Write a review" link from your Google Business Profile
  // (in the profile, choose "Ask for reviews" and copy the link).
  googleReviewUrl: "",

  // Set to true to show "Gutter Guys is not licensed by the California
  // Contractors State License Board." Off by Jacob's choice (Dec 2026); see
  // docs/LEGAL_REVIEW.md section 1 for what that means for repair and
  // handyman ads.
  notLicensedDisclosure: false,

  // TODO(owner): real customer reviews only, copied from where they were posted.
  reviews: [],

  // TODO(owner, optional): final logo files in /public/brand.
  logoFiles: {},

  pricing: {
    // TODO(owner): replace every number below with your real prices, then set true.
    published: false,
    minimumJob: 150, // TODO(owner): placeholder
    // Jacob prices by the square foot of the home (Dec 2026).
    perSqFt: {
      1: 0.1, // TODO(owner): placeholder, dollars per sq ft, one story
      2: 0.13, // TODO(owner): placeholder, dollars per sq ft, two stories
      3: 0.17, // TODO(owner): placeholder, dollars per sq ft, three stories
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
      }, // TODO(owner): placeholder
      "roof-edge-debris-removal": {
        label: "Roof-edge debris removal",
        unit: "home",
        price: 75,
      }, // TODO(owner): placeholder
    },
    quotedOnSite: ["gutter-repair", "gutter-guard-installation"],
  },
};
