/**
 * Site-wide copy, navigation, feature flags and the seasonal banner.
 * Edit text here; components read from this file.
 */

export const siteConfig = {
  /** Visible "last updated" date for pages without their own date. ISO date. */
  lastUpdated: "2026-12-03",

  tagline: "Bay Area Gutter Cleaning",

  cta: {
    quote: "Request a quote",
    /** The phone number is appended automatically: "Call (510) 371-4872" */
    callPrefix: "Call",
  },

  nav: [
    { href: "/services/gutter-cleaning", label: "Gutter Cleaning" },
    { href: "/service-area", label: "Service Area" },
    { href: "/faq", label: "FAQ" },
    { href: "/guides", label: "Guides" },
    { href: "/about", label: "About" },
  ],

  hero: {
    eyebrow: "Bay Area Gutter Cleaning",
    headline: ["Clear gutters", "for Bay Area homes"],
    promise:
      "We clear the leaves and debris from your gutters so rain can drain the way it should.",
  },

  /**
   * Feature flags.
   * beforeAfter stays hidden until real photos are added below.
   */
  features: {
    beforeAfter: {
      enabled: false, // TODO(owner): set to true once real photos are added
      // TODO(owner): put real photos in /public/photos and fill these in.
      // Use photos of your own work only.
      pairs: [] as {
        before: string;
        after: string;
        /** Describe what the photo shows, e.g. "Gutter on a two-story home in Fremont, full of oak leaves" */
        beforeAlt: string;
        afterAlt: string;
        caption?: string;
      }[],
    },
  },

  /**
   * One-line seasonal banner, by month (1 = January). The Bay Area rainy
   * season generally runs from about October to April.
   */
  seasonMessages: {
    1: "Mid-rainy-season check: overflowing gutters are a sign it is time for a cleaning.",
    2: "Mid-rainy-season check: overflowing gutters are a sign it is time for a cleaning.",
    3: "Spring is a good time to clear out debris left behind by winter storms.",
    4: "Spring is a good time to clear out debris left behind by winter storms.",
    5: "The dry season is an easy time to get your gutters cleaned and ready for fall.",
    6: "The dry season is an easy time to get your gutters cleaned and ready for fall.",
    7: "The dry season is an easy time to get your gutters cleaned and ready for fall.",
    8: "Plan ahead: book your fall gutter cleaning before the leaves start to drop.",
    9: "Fall is here: clean your gutters before the rains start.",
    10: "Fall is here: clean your gutters before the rains start.",
    11: "The rainy season is starting. Clear gutters help rain drain the way it should.",
    12: "Mid-rainy-season check: overflowing gutters are a sign it is time for a cleaning.",
  } as Record<number, string>,
} as const;
