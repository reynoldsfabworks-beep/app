import { business } from "@config/business";
import { enabledServices } from "@config/services";

/**
 * What the top of the home page leads with, by season. The month is read
 * each day (see src/app/page.tsx), so this changes on its own.
 *
 * `featured` lists service slugs in the order the home page shows them;
 * services left out keep their usual order after these.
 */
export type HomeSeason = {
  id: string;
  /** Months 1-12. */
  months: number[];
  /** One line under the main heading. */
  valueProp: string;
  /** Heading on the price card in the first view. */
  cardHeading: string;
  /** Offer (from config/offers.ts) the price card starts with. */
  offer: string;
  featured: string[];
};

export const homeSeasons: HomeSeason[] = [
  {
    id: "rainy",
    months: [1, 2],
    valueProp:
      "Overflowing gutters? See your price and book a cleaning online in about a minute.",
    cardHeading: "See your price and book",
    offer: "gutter-cleaning",
    featured: [
      "gutter-cleaning",
      "window-cleaning",
      "gutter-guard-installation",
      "dryer-vent-cleaning",
      "yard-care-and-landscaping",
    ],
  },
  // Holiday lights are a main job in November and December (Jacob, Dec 8,
  // 2026).
  {
    id: "holidays",
    months: [11, 12],
    valueProp:
      "Gutters cleared before the storms and holiday lights hung for the season. See your price and book online in about a minute.",
    cardHeading: "See your price and book",
    offer: "gutter-cleaning",
    featured: [
      "gutter-cleaning",
      "holiday-light-installation",
      "window-cleaning",
      "gutter-guard-installation",
      "dryer-vent-cleaning",
      "yard-care-and-landscaping",
    ],
  },
  {
    id: "spring",
    months: [3, 4, 5],
    valueProp:
      "Spring cleanup: clear windows, a clean house and driveway, washed solar panels and empty gutters.",
    cardHeading: "See your price and book",
    offer: "window-cleaning",
    featured: [
      "window-cleaning",
      "soft-washing",
      "solar-panel-cleaning",
      "driveway-and-concrete-cleaning",
      "gutter-cleaning",
      "yard-care-and-landscaping",
    ],
  },
  {
    id: "summer",
    months: [6, 7, 8],
    valueProp:
      "Summer jobs: solar panels, windows, dryer vents, soft washing and yard work, booked online at a set price.",
    cardHeading: "See your price and book",
    offer: "solar-panel-cleaning",
    featured: [
      "solar-panel-cleaning",
      "window-cleaning",
      "dryer-vent-cleaning",
      "soft-washing",
      "yard-care-and-landscaping",
    ],
  },
  {
    id: "fall",
    months: [9, 10],
    valueProp:
      "Leaves are coming down: book your gutter cleaning before the first big rain.",
    cardHeading: "See your price and book",
    offer: "gutter-cleaning",
    featured: [
      "gutter-cleaning",
      "window-cleaning",
      "yard-care-and-landscaping",
      "gutter-guard-installation",
      "dryer-vent-cleaning",
    ],
  },
];

/**
 * Short names for the job picker on the home page price card. The card shows
 * the season's job first, then the next two featured jobs that have one here.
 */
export const jobChipLabels: Record<string, string> = {
  "gutter-cleaning": "Gutters",
  "window-cleaning": "Windows",
  "gutter-guard-installation": "Gutter guards",
  "dryer-vent-cleaning": "Dryer vent",
  "soft-washing": "House washing",
  "solar-panel-cleaning": "Solar panels",
  "driveway-and-concrete-cleaning": "Driveway",
  "yard-care-and-landscaping": "Yard care",
  "holiday-light-installation": "Holiday lights",
};

/**
 * A short extra line under the home page buttons in some months, for a job
 * that is in season. It shows only while that service is turned on in
 * config/services.ts, and never names a price.
 */
export type HomeNote = {
  /** Months 1-12. */
  months: number[];
  /** The service (config/services.ts slug) this line is about. */
  service: string;
  lead: string;
  text: string;
  /** The text message the link starts. */
  textBody: string;
  /**
   * An offer in config/offers.ts to book online instead, when online
   * booking is on.
   */
  offer?: string;
};

export const homeNotes: HomeNote[] = [
  {
    months: [11, 12],
    service: "holiday-light-installation",
    lead: "Holiday lights",
    text: "We hang your lights along the roofline, and take them down in January.",
    textBody: `Hi ${business.name}, I would like a price for holiday lights. Here is a photo of the front of my house:`,
    offer: "holiday-light-hanging",
  },
  {
    months: [1],
    service: "holiday-light-installation",
    lead: "Holiday lights",
    text: "We take them down and pack them up for next year.",
    textBody: `Hi ${business.name}, I would like a price to take down my holiday lights. Here is a photo of the front of my house:`,
    offer: "holiday-light-takedown",
  },
];

/** This month's note, if any, while its service is offered. */
export const homeNoteFor = (month: number): HomeNote | undefined =>
  homeNotes.find(
    (n) =>
      n.months.includes(month) &&
      enabledServices.some((s) => s.slug === n.service),
  );

export const homeSeasonFor = (month: number): HomeSeason =>
  homeSeasons.find((s) => s.months.includes(month)) ?? homeSeasons[0];
