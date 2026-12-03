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
  phone: { display: string; e164: string };
  email?: string;
  hours?: OpeningHours[];
  license?: { label: string; number: string; verifyUrl?: string };
  /** Insurance statement, only with proof, e.g. "General liability insured". */
  insurance?: string;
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
 * Price ranges for the estimator, /pricing and structured data.
 *
 * `published: false` keeps every number off the live (production) site.
 * Local and preview builds show them with a "placeholder prices" label so you
 * can check the tools. Replace the numbers, then set `published: true`.
 */
export type Pricing = {
  published: boolean;
  /** Smallest total for any job. */
  minimumJob: number;
  /** Gutter cleaning price per linear foot of gutter, by number of stories. */
  perFoot: Record<1 | 2 | 3, PriceRange>;
  /** Home size brackets, mapped to a typical gutter length in feet. */
  homeSizes: { id: string; label: string; feet: PriceRange }[];
  /** Add-ons the estimator can include, keyed by service slug. */
  addOns: Record<
    string,
    {
      label: string;
      unit: "home" | "downspout";
      price: PriceRange;
      defaultQty?: number;
    }
  >;
  /** Services priced only after seeing the home or photos. */
  quotedOnSite: string[];
};

export const business: Business = {
  name: "Gutter Guys",

  // TODO(owner): your registered business name, e.g. "Gutter Guys LLC".
  legalName: undefined,

  // TODO(owner): confirm the city you are based in. Used in titles, H1s and
  // structured data as "Gutter Guys, <city> gutter cleaning".
  baseCity: "Newark",
  state: "CA",
  region: "San Francisco Bay Area",
  tagline: "Gutter cleaning & home care needs",

  phone: {
    display: "(510) 371-4872",
    e164: "+15103714872",
  },

  // TODO(owner): business email address.
  email: undefined,

  // TODO(owner): business hours, e.g.
  // [{ days: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], opens: "07:00", closes: "18:00" }]
  hours: undefined,

  // TODO(owner): contractor license, only if you hold one.
  license: undefined,

  // TODO(owner): insurance statement, only with proof.
  insurance: undefined,

  // TODO(owner): year you started (years in business are calculated from it).
  foundedYear: undefined,

  founder: {
    name: "Jacob Reynolds",
    title: "Founder",
    reason:
      "to offer affordable gutter cleaning and home repairs, and to give back to the community",
  },

  // Written from what Jacob told us. Edit freely; keep it true.
  aboutStory: [
    "I'm Jacob Reynolds, and I started Gutter Guys to give homeowners affordable gutter cleaning and affordable home maintenance and repairs.",
    "Gutter Guys is also my way of giving back. Through donations and charity, I want the business to support the community it works in, and to help people who are down on their luck find work.",
  ],

  // TODO(owner): only promises you keep on every job (for example calling
  // ahead, or hauling away all debris). Shown on the About page.
  commitments: undefined,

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

  // TODO(owner): are you licensed by the California Contractors State License
  // Board (CSLB)? If yes, fill in `license` above. If no, set this to true and
  // the site will say so, as California law requires for contractor ads by
  // unlicensed businesses. See docs/LEGAL_REVIEW.md.
  notLicensedDisclosure: false,

  // TODO(owner): real customer reviews only, copied from where they were posted.
  reviews: [],

  // TODO(owner, optional): final logo files in /public/brand.
  logoFiles: {},

  pricing: {
    // TODO(owner): replace every number below with your real prices, then set true.
    published: false,
    minimumJob: 150, // TODO(owner): placeholder
    perFoot: {
      1: [1.25, 1.75], // TODO(owner): placeholder, per foot, one story
      2: [1.75, 2.5], // TODO(owner): placeholder, per foot, two stories
      3: [2.5, 3.5], // TODO(owner): placeholder, per foot, three stories
    },
    homeSizes: [
      { id: "small", label: "Under 1,500 sq ft", feet: [90, 140] },
      { id: "medium", label: "1,500 to 2,500 sq ft", feet: [140, 200] },
      { id: "large", label: "2,500 to 3,500 sq ft", feet: [200, 260] },
      { id: "xl", label: "Over 3,500 sq ft", feet: [260, 340] },
    ],
    addOns: {
      "downspout-flushing": {
        label: "Downspout flushing",
        unit: "downspout",
        price: [10, 20],
        defaultQty: 4,
      }, // TODO(owner): placeholder
      "roof-edge-debris-removal": {
        label: "Roof-edge debris removal",
        unit: "home",
        price: [50, 125],
      }, // TODO(owner): placeholder
    },
    quotedOnSite: ["gutter-repair", "gutter-guard-installation"],
  },
};
