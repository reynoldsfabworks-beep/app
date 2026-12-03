/**
 * Business facts: the single source of truth for every page, the footer,
 * structured data (JSON-LD), llms.txt and the quote form.
 *
 * RULES
 * - Only put facts here that the owner has confirmed.
 * - Anything left `undefined` or empty is hidden on the site automatically.
 * - Lines marked TODO are waiting on the owner. See CONTENT_TODO.md.
 */

export type Region = "East Bay" | "South Bay" | "Peninsula" | "San Francisco";

export type City = {
  /** URL slug, e.g. "fremont" -> /service-area/fremont */
  slug: string;
  name: string;
  region: Region;
  /** ZIP codes used by the "Do we serve your area?" check. */
  zips: string[];
  /**
   * Only confirmed cities appear on the site, in JSON-LD and in the area
   * check. Unconfirmed cities are ignored everywhere.
   */
  confirmed: boolean;
  /**
   * Owner-supplied local notes (neighborhoods you work in, common trees or
   * debris you see there, typical home styles, scheduling notes).
   * A city page is only generated when the city is confirmed AND has at
   * least MIN_LOCAL_NOTES notes, so every city page has real, unique content.
   */
  localNotes: string[];
};

export type Review = {
  author: string;
  /** 1-5. Only add reviews you can link to or prove. */
  rating: number;
  body: string;
  /** ISO date, e.g. "2026-10-14" */
  date: string;
  source?: string;
};

export type OpeningHours = {
  /** schema.org day names, e.g. ["Monday", "Tuesday"] */
  days: string[];
  /** 24h "HH:MM" */
  opens: string;
  closes: string;
};

export type Business = {
  name: string;
  legalName?: string;
  /** Short description of what the business does. Used in the entity sentence. */
  service: string;
  areaName: string;
  phone: {
    display: string;
    /** E.164, used for tel: links and JSON-LD */
    e164: string;
  };
  domain: string;
  email?: string;
  hours?: OpeningHours[];
  /** Free text, e.g. "Most homes fall between $X and $Y". Only if confirmed. */
  pricing?: string;
  license?: { label: string; number: string; verifyUrl?: string };
  insurance?: string;
  yearsInBusiness?: number;
  /** Short owner story for /about. Hidden when empty. */
  aboutStory?: string[];
  /** Profile links (Google Business Profile, Yelp, Nextdoor, Facebook...) */
  sameAs: string[];
  reviews: Review[];
  cities: City[];
};

/** A city page needs at least this many owner notes before it is generated. */
export const MIN_LOCAL_NOTES = 2;

export const business: Business = {
  name: "Golden Gate Gutters",
  service: "residential gutter cleaning",
  areaName: "San Francisco Bay Area",
  phone: {
    display: "(510) 371-4872",
    e164: "+15103714872",
  },
  domain: "golden-gate-gutters.com",

  // TODO(owner): business email address (shown on /about and in the footer).
  email: undefined,

  // TODO(owner): business hours, e.g. [{ days: ["Monday","Tuesday","Wednesday","Thursday","Friday"], opens: "08:00", closes: "17:00" }]
  hours: undefined,

  // TODO(owner): pricing guidance, only if you want it public.
  pricing: undefined,

  // TODO(owner): contractor license (label, number, optional CSLB lookup URL).
  license: undefined,

  // TODO(owner): insurance statement, only with proof (e.g. "General liability insured").
  insurance: undefined,

  // TODO(owner): years in business.
  yearsInBusiness: undefined,

  // TODO(owner): a few short paragraphs about who you are.
  aboutStory: undefined,

  // TODO(owner): profile URLs (Google Business Profile, Yelp, Nextdoor...).
  sameAs: [],

  // TODO(owner): real customer reviews only. Never invent reviews.
  reviews: [],

  // TODO(owner): confirm each city you serve (set confirmed: true), verify
  // the ZIP lists, and add at least two local notes per city.
  cities: [
    {
      slug: "newark",
      name: "Newark",
      region: "East Bay",
      zips: ["94560"], // TODO(owner): verify
      confirmed: false, // TODO(owner): confirm
      localNotes: [], // TODO(owner)
    },
    {
      slug: "fremont",
      name: "Fremont",
      region: "East Bay",
      zips: ["94536", "94537", "94538", "94539", "94555"], // TODO(owner): verify
      confirmed: false, // TODO(owner): confirm
      localNotes: [], // TODO(owner)
    },
    {
      slug: "union-city",
      name: "Union City",
      region: "East Bay",
      zips: ["94587"], // TODO(owner): verify
      confirmed: false, // TODO(owner): confirm
      localNotes: [], // TODO(owner)
    },
    {
      slug: "hayward",
      name: "Hayward",
      region: "East Bay",
      zips: ["94540", "94541", "94542", "94543", "94544", "94545", "94557"], // TODO(owner): verify
      confirmed: false, // TODO(owner): confirm
      localNotes: [], // TODO(owner)
    },
    {
      slug: "milpitas",
      name: "Milpitas",
      region: "South Bay",
      zips: ["95035", "95036"], // TODO(owner): verify
      confirmed: false, // TODO(owner): confirm
      localNotes: [], // TODO(owner)
    },
    {
      slug: "san-jose",
      name: "San Jose",
      region: "South Bay",
      // TODO(owner): verify, and trim to the parts of San Jose you serve.
      zips: [
        "95002", "95110", "95111", "95112", "95113", "95116", "95117", "95118",
        "95119", "95120", "95121", "95122", "95123", "95124", "95125", "95126",
        "95127", "95128", "95129", "95130", "95131", "95132", "95133", "95134",
        "95135", "95136", "95138", "95139", "95148",
      ],
      confirmed: false, // TODO(owner): confirm
      localNotes: [], // TODO(owner)
    },
    {
      slug: "oakland",
      name: "Oakland",
      region: "East Bay",
      // TODO(owner): verify, and trim to the parts of Oakland you serve.
      zips: [
        "94601", "94602", "94603", "94605", "94606", "94607", "94609", "94610",
        "94611", "94612", "94618", "94619", "94621",
      ],
      confirmed: false, // TODO(owner): confirm
      localNotes: [], // TODO(owner)
    },
    {
      slug: "san-francisco",
      name: "San Francisco",
      region: "San Francisco",
      // TODO(owner): verify, and trim to the neighborhoods you serve.
      zips: [
        "94102", "94103", "94104", "94105", "94107", "94108", "94109", "94110",
        "94111", "94112", "94114", "94115", "94116", "94117", "94118", "94121",
        "94122", "94123", "94124", "94127", "94129", "94130", "94131", "94132",
        "94133", "94134", "94158",
      ],
      confirmed: false, // TODO(owner): confirm
      localNotes: [], // TODO(owner)
    },
  ],
};
