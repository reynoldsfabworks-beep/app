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
    months: [11, 12, 1, 2],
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
};

export const homeSeasonFor = (month: number): HomeSeason =>
  homeSeasons.find((s) => s.months.includes(month)) ?? homeSeasons[0];
