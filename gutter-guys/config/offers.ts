import { business } from "./business";

/**
 * Jobs customers can price and book online, without a quote visit.
 *
 * Every price here shows on the site and is what the customer is charged,
 * as long as the job matches what they entered. Change any number and
 * redeploy. Gutter cleaning prices live in `pricing` in config/business.ts
 * and are read from there.
 *
 * Prices set Dec 4, 2026 from Bay Area price research, a little under the
 * usual local range, and approved by Jacob the same day. See
 * docs/PRICING.md for the sources.
 */

export type Stories = 1 | 2 | 3;

/** Trash can cleaning: per can on its own, and per can added to a wash. */
const trashCan = { each: 20, withWash: 10 };

/**
 * Window cleaning, per window: inside and out, outside only, and outside
 * added to a gutter cleaning. Bay Area companies charge about $10 to $18 a
 * window inside and out (Dec 2026, docs/PRICING.md).
 */
const windowPrice = { both: 11, outside: 7, withGutters: 6 };

/**
 * Jobs added Dec 8, 2026 (window screens, downspout extensions, fence and
 * deck staining, TV mounting, handyman hours, trash can valet). Jacob asked
 * for them with prices; Claude set the prices from research
 * (docs/PRICING.md). Their sizes were first capped to keep every job under
 * $1,000, the most work done without a contractor's license may cost in
 * California. On Dec 8, 2026 Jacob chose to let customers book any price,
 * so the caps now only keep each job to one day's work (tests/jobs.test.ts
 * checks this). The license risk is in docs/LEGAL_REVIEW.md section 1.
 */
const downspoutExtension = 35;

/** How the main part of a job is measured and priced. */
export type Measure =
  /** By the home's living area and stories, like gutter cleaning. */
  | {
      kind: "home";
      perSqFt: Record<Stories, number>;
      /**
       * A set amount added before the per-square-foot price, for packages
       * whose other jobs do not grow with the home. With it, the price
       * never goes below the offer's `minimum`.
       */
      base?: number;
      /** Work minutes per 1,000 sq ft on one story. */
      minutesPer1000: number;
      /** Multiplies the minutes for taller homes. */
      storyFactor: Record<Stories, number>;
    }
  /** Pick one size, e.g. a one-car or two-car driveway. */
  | {
      kind: "choice";
      label: string;
      options: { id: string; label: string; price: number; minutes: number }[];
    }
  /** A number of things: panels, cans, dogs, feet of fence. */
  | {
      kind: "count";
      label: string;
      unit: string;
      units: string;
      /** Price for the first one. */
      first: number;
      /** Price for each one after the first. */
      each: number;
      min: number;
      max: number;
      default: number;
      /** Work minutes for each one. */
      minutesEach: number;
      /** How to count or measure, under the price line. */
      hint?: string;
    }
  /** Hours of work at an hourly rate. */
  | {
      kind: "hours";
      label: string;
      rate: number;
      min: number;
      max: number;
      default: number;
    };

/** Something added to the job. Yes/no, or a number of them when `per` is set. */
export type Extra = {
  id: string;
  label: string;
  /** Price, or price per one when `per` is set. */
  price: number;
  minutes: number;
  per?: { unit: string; units: string; max: number; default?: number };
  /** Price per unit of the main measure instead (e.g. per foot of fence). */
  perMeasureUnit?: boolean;
  hint?: string;
};

/**
 * A repeat schedule. `factor` multiplies the price of each visit: 0.9 is
 * 10% off. Repeat visits come back on the same weekday and time.
 */
export type Plan = {
  id: string;
  label: string;
  everyWeeks: number;
  factor: number;
};

export type Offer = {
  id: string;
  /** Shown on the booking page and in emails. */
  name: string;
  /** Service page slug in config/services.ts, if it has one. */
  service?: string;
  /** One line under the name on the booking page. */
  blurb: string;
  /** What the price covers, one short sentence. */
  includes: string;
  /** How the customer can get ready, in the booking email and on the booked screen. */
  prep?: string;
  /**
   * Months until the job is usually due again, matching the service page's
   * "how often" answer. With it, the booking form offers an optional reminder.
   * Jacob left the timing to Claude (Dec 4, 2026): 12 for gutters, dryer
   * vents, washing and driveways; 6 for windows and solar panels.
   */
  remindMonths?: number;
  measure: Measure;
  extras: Extra[];
  /** Smallest total for one visit, before the trip fee. */
  minimum: number;
  /** Minutes to set up and pack up, on top of the work. */
  baseMinutes: number;
  /** Repeat schedules, besides a one-time visit. */
  plans?: Plan[];
  /** True when the job is only sold as a repeat plan. */
  planOnly?: boolean;
  /**
   * Taken when booked, but not advertised (Jacob, Dec 8, 2026: "put them on
   * the back burner"). Left off the booking page's list, /pricing, /plans
   * and llms.txt; still booked from its link on the services page
   * (/book?offer=id). Delete the line to advertise it again.
   */
  quiet?: boolean;
  /**
   * A second visit after the main job, like taking holiday lights down.
   * Listed after the main job on its service page, and left out of the
   * service's "from" price.
   */
  followUp?: boolean;
  /** A discount when all the listed extras are chosen. */
  bundle?: { label: string; extras: string[]; factor: number };
  /**
   * Only booked for days between these dates each year, as "MM-DD". `to`
   * may fall in the next year ("12-26" to "01-31").
   */
  season?: { from: string; to: string };
};

const p = business.pricing;

const windowExtras = {
  upper: {
    id: "upper-story",
    label: "Windows on the second story or higher",
    price: 3,
    minutes: 3,
    per: { unit: "window", units: "windows", max: 60, default: 8 },
    hint: "The outside glass up high takes a taller ladder.",
  },
  skylights: {
    id: "skylights",
    label: "Skylights",
    price: 15,
    minutes: 10,
    per: { unit: "skylight", units: "skylights", max: 10, default: 1 },
  },
} satisfies Record<string, Extra>;

const windowPlans: Plan[] = [
  { id: "twice-a-year", label: "Twice a year", everyWeeks: 26, factor: 0.9 },
  {
    id: "every-3-months",
    label: "Every 3 months",
    everyWeeks: 13,
    factor: 0.85,
  },
];

/**
 * Move-in special (approved by Jacob, December 5, 2026; his friend's idea:
 * $750, with 3 trash cans). The gutters are priced by the home's size at
 * 10% off; the rest is the same for every home: 20 windows inside and out,
 * one dryer vent, a two-car driveway and 3 trash cans. $750 covers homes up
 * to 2,000 sq ft on one or two stories.
 *
 * Booked separately at today's prices, the same jobs for a 2,000 sq ft
 * two-story home come to $868 (gutters $260, windows $220, dryer vent
 * $129, driveway $199, cans $60). tests/jobs.test.ts checks the special
 * always costs less than booking each job on its own.
 */
const moveIn = { price: 750, upToSqFt: 2000, gutterFactor: 0.9 };

/**
 * Holiday lights (approved by Jacob, December 5, 2026): we hang the
 * customer's own lights along the roofline, and take them down after the
 * holidays. Lights we supply are quoted from photos. Bay Area installers
 * charge about $2 to $5 a foot to hang lights, usually with a $150 to $300
 * minimum, and about $0.50 to $1 a foot to take them down (Dec 2026,
 * docs/PRICING.md).
 */
const holidayLights = {
  hangPerFoot: 3,
  hangMinimum: 199,
  takeDownPerFoot: 1,
  takeDownMinimum: 99,
};
const rooflineHint =
  "Measure along the edge of the roof where the lights go, or pace it off on the ground below.";
const moveInPerSqFt: Record<Stories, number> = {
  1: p.perSqFt[1] * moveIn.gutterFactor,
  2: p.perSqFt[2] * moveIn.gutterFactor,
  3: p.perSqFt[3] * moveIn.gutterFactor,
};

export const offers: Offer[] = [
  {
    id: "gutter-cleaning",
    name: "Gutter cleaning",
    service: "gutter-cleaning",
    blurb: "Priced by the size of your home and how many stories it has.",
    includes:
      "Every gutter cleared by hand, downspouts checked, debris bagged and hauled away, and photos when we finish.",
    prep: "Please unlock any side gates and keep pets inside while we work.",
    remindMonths: 12,
    measure: {
      kind: "home",
      perSqFt: p.perSqFt,
      minutesPer1000: 35,
      storyFactor: { 1: 1, 2: 1.3, 3: 1.6 },
    },
    extras: [
      {
        id: "downspout-flushing",
        label: p.addOns["downspout-flushing"]?.label ?? "Downspout flushing",
        price: p.addOns["downspout-flushing"]?.price ?? 15,
        minutes: 5,
        per: { unit: "downspout", units: "downspouts", max: 20, default: 4 },
        hint: "Most homes have 4 to 6.",
      },
      {
        id: "roof-edge-debris-removal",
        label:
          p.addOns["roof-edge-debris-removal"]?.label ??
          "Roof-edge debris removal",
        price: p.addOns["roof-edge-debris-removal"]?.price ?? 75,
        minutes: 30,
        hint: "Leaves and needles cleared from the roof edge and valleys.",
      },
      {
        id: "dryer-vent-same-visit",
        label: "Dryer vent cleaning, same visit",
        price: 99,
        minutes: 50,
        hint: "$30 less than booking it on its own.",
      },
      {
        id: "windows-outside-same-visit",
        label: "Outside window cleaning, same visit",
        price: windowPrice.withGutters,
        minutes: 4,
        per: { unit: "window", units: "windows", max: 80, default: 20 },
        hint: `Instead of $${windowPrice.outside} a window on its own. Count each window frame once.`,
      },
      {
        id: "downspout-extensions",
        label: "Downspout extensions and splash blocks",
        price: downspoutExtension,
        minutes: 15,
        per: { unit: "downspout", units: "downspouts", max: 20, default: 4 },
        hint: "An extension and a splash block on each downspout, parts included.",
      },
    ],
    minimum: p.minimumJob,
    baseMinutes: 45,
    plans: [
      {
        id: "twice-a-year",
        label: "Twice a year, spring and fall",
        everyWeeks: 26,
        factor: 0.9,
      },
    ],
    bundle: {
      label: "Rainy-season package",
      extras: ["downspout-flushing", "roof-edge-debris-removal"],
      factor: 0.9,
    },
  },
  {
    id: "window-cleaning",
    name: "Window cleaning, inside and out",
    service: "window-cleaning",
    blurb:
      "Priced per window, both sides. Count each window frame once; a sliding door counts as one.",
    includes:
      "The glass washed inside and out, frames and sills wiped, and photos when we finish.",
    prep: "Please clear the window sills, move anything fragile away from the windows, and keep pets inside. Won't be home? Just tell us how to get in.",
    remindMonths: 6,
    measure: {
      kind: "count",
      label: "Windows",
      unit: "window",
      units: "windows",
      first: windowPrice.both,
      each: windowPrice.both,
      min: 5,
      max: 80,
      default: 20,
      minutesEach: 8,
    },
    extras: [
      {
        id: "screens",
        label: "Wash the screens",
        price: 3,
        minutes: 2,
        per: { unit: "screen", units: "screens", max: 80, default: 10 },
      },
      {
        id: "tracks",
        label: "Clean the window tracks",
        price: 3,
        minutes: 3,
        per: { unit: "track", units: "tracks", max: 80, default: 10 },
        hint: "Dirt and dead bugs vacuumed out and the tracks wiped.",
      },
      windowExtras.upper,
      windowExtras.skylights,
    ],
    minimum: 149,
    baseMinutes: 20,
    plans: windowPlans,
  },
  {
    id: "window-cleaning-outside",
    name: "Window cleaning, outside only",
    service: "window-cleaning",
    blurb:
      "Priced per window, outside glass only. Good between full cleanings, or added to a gutter cleaning.",
    includes:
      "The outside glass washed, frames and sills wiped, and photos when we finish.",
    prep: "Please unlock any side gates, turn off sprinklers that reach the windows, and keep pets inside while we work.",
    remindMonths: 6,
    measure: {
      kind: "count",
      label: "Windows",
      unit: "window",
      units: "windows",
      first: windowPrice.outside,
      each: windowPrice.outside,
      min: 5,
      max: 80,
      default: 20,
      minutesEach: 4,
    },
    extras: [
      {
        id: "screens",
        label: "Wash the screens",
        price: 3,
        minutes: 2,
        per: { unit: "screen", units: "screens", max: 80, default: 10 },
      },
      windowExtras.upper,
      windowExtras.skylights,
    ],
    minimum: 129,
    baseMinutes: 20,
    plans: windowPlans,
  },
  {
    id: "dryer-vent-cleaning",
    name: "Dryer vent cleaning",
    service: "dryer-vent-cleaning",
    blurb: "A flat price per dryer vent.",
    includes:
      "Lint cleared from the vent duct, from the back of the dryer to the outside wall, the outside hood cleaned, and the duct checked for crushed or loose sections.",
    prep: "Please make sure we can reach the dryer and the outside vent, and leave the dryer empty. Won't be home? Just tell us how to get in.",
    remindMonths: 12,
    measure: {
      kind: "count",
      label: "Dryer vents",
      unit: "vent",
      units: "vents",
      first: 129,
      each: 79,
      min: 1,
      max: 3,
      default: 1,
      minutesEach: 45,
    },
    extras: [
      {
        id: "roof-exit",
        label: "The vent comes out on the roof",
        price: 60,
        minutes: 30,
      },
    ],
    minimum: 129,
    baseMinutes: 15,
    plans: [
      { id: "yearly", label: "Once a year", everyWeeks: 52, factor: 0.9 },
    ],
  },
  {
    id: "house-soft-wash",
    name: "House soft washing",
    service: "soft-washing",
    blurb: "Priced by the size of your home and how many stories it has.",
    includes:
      "All outside walls, eaves and trim washed with a low-pressure soft wash, and plants rinsed before and after.",
    prep: "Please close the windows and doors, move things away from the walls, and turn off the sprinklers.",
    remindMonths: 12,
    measure: {
      kind: "home",
      perSqFt: { 1: 0.22, 2: 0.26, 3: 0.32 },
      minutesPer1000: 75,
      storyFactor: { 1: 1, 2: 1.25, 3: 1.5 },
    },
    extras: [
      {
        id: "gutter-faces",
        label: "Wash the outside of the gutters",
        price: 69,
        minutes: 30,
      },
      {
        id: "trash-cans-same-visit",
        label: "Trash can cleaning, same visit",
        price: trashCan.withWash,
        minutes: 10,
        per: { unit: "can", units: "cans", max: 6, default: 2 },
        hint: `Instead of $${trashCan.each} a can on its own.`,
      },
    ],
    minimum: 349,
    baseMinutes: 60,
  },
  {
    id: "fence-soft-wash",
    name: "Fence soft washing",
    service: "soft-washing",
    blurb: "Priced by the length of the fence, for wood or vinyl up to 6 feet.",
    includes:
      "The gray, weathered surface and green growth washed off with low pressure, and plants rinsed before and after.",
    prep: "Please move things away from the fence, unlock any gates and turn off the sprinklers.",
    remindMonths: 12,
    measure: {
      kind: "count",
      label: "Length of fence",
      unit: "foot",
      units: "feet",
      first: 1.1,
      each: 1.1,
      min: 20,
      max: 600,
      default: 100,
      minutesEach: 0.6,
    },
    extras: [
      {
        id: "both-sides",
        label: "Wash both sides",
        price: 0.9,
        minutes: 0.5,
        perMeasureUnit: true,
      },
      {
        id: "trash-cans-same-visit",
        label: "Trash can cleaning, same visit",
        price: trashCan.withWash,
        minutes: 10,
        per: { unit: "can", units: "cans", max: 6, default: 2 },
        hint: `Instead of $${trashCan.each} a can on its own.`,
      },
    ],
    minimum: 175,
    baseMinutes: 30,
  },
  {
    id: "solar-panel-cleaning",
    name: "Solar panel cleaning",
    service: "solar-panel-cleaning",
    blurb: "Priced per panel. Count them on your solar app or from the street.",
    includes:
      "Each panel washed with a soft brush and water, never a pressure washer, and photos when we finish.",
    prep: "Please unlock any side gates and keep pets inside while we work.",
    remindMonths: 6,
    measure: {
      kind: "count",
      label: "Solar panels",
      unit: "panel",
      units: "panels",
      first: 8,
      each: 8,
      min: 4,
      max: 60,
      default: 20,
      minutesEach: 2.5,
    },
    extras: [
      {
        id: "second-story",
        label: "The panels are on a two-story roof",
        price: 50,
        minutes: 30,
      },
    ],
    minimum: 149,
    baseMinutes: 30,
    plans: [
      {
        id: "twice-a-year",
        label: "Twice a year",
        everyWeeks: 26,
        factor: 0.9,
      },
    ],
  },
  {
    id: "driveway-cleaning",
    name: "Driveway and concrete cleaning",
    service: "driveway-and-concrete-cleaning",
    blurb:
      "Priced by the size of the driveway, plus any walks, patios or stains.",
    includes:
      "The concrete pressure washed and rinsed, with grime washed out of cracks and joints.",
    prep: "Please move cars and anything else off the areas to be washed.",
    remindMonths: 12,
    measure: {
      kind: "choice",
      label: "Driveway size",
      options: [
        {
          id: "one-car",
          label: "One car wide (about 300 sq ft)",
          price: 149,
          minutes: 60,
        },
        {
          id: "two-car",
          label: "Two cars wide (about 600 sq ft)",
          price: 199,
          minutes: 90,
        },
        {
          id: "three-car",
          label: "Three cars wide or extra long (about 900 sq ft)",
          price: 269,
          minutes: 120,
        },
      ],
    },
    extras: [
      {
        id: "walkway",
        label: "Front walk and steps",
        price: 49,
        minutes: 20,
      },
      {
        id: "patio",
        label: "Patio or back slab, up to about 300 sq ft",
        price: 99,
        minutes: 45,
      },
      {
        id: "oil-stains",
        label: "Oil stain treatment",
        price: 25,
        minutes: 10,
        per: { unit: "stain", units: "stains", max: 10, default: 1 },
        hint: "Most stains fade a lot; very old ones may not lift all the way.",
      },
      {
        id: "trash-cans-same-visit",
        label: "Trash can cleaning, same visit",
        price: trashCan.withWash,
        minutes: 10,
        per: { unit: "can", units: "cans", max: 6, default: 2 },
        hint: `Instead of $${trashCan.each} a can on its own.`,
      },
    ],
    minimum: 149,
    baseMinutes: 20,
  },
  /**
   * Driveway sealing, added Dec 8, 2026 at Jacob's request, priced by Claude
   * from research (docs/PRICING.md). Sealcoating is licensed work at $1,000
   * and up, so these stay far under it. Sealing is its own visit, on a dry
   * day after any cleaning.
   */
  {
    id: "asphalt-sealcoating",
    name: "Asphalt driveway sealcoating",
    service: "driveway-and-concrete-cleaning",
    blurb:
      "Priced by the size of the driveway. Done on a dry day; if rain is coming, we move it.",
    includes:
      "The driveway swept and blown clean, then one coat of asphalt sealer, with the edges done by hand.",
    prep: "Please keep cars off from the night before until 48 hours after, and turn off sprinklers that reach the driveway.",
    remindMonths: 24,
    measure: {
      kind: "choice",
      label: "Driveway size",
      options: [
        {
          id: "one-car",
          label: "One car wide (about 300 sq ft)",
          price: 199,
          minutes: 60,
        },
        {
          id: "two-car",
          label: "Two cars wide (about 600 sq ft)",
          price: 279,
          minutes: 90,
        },
        {
          id: "three-car",
          label: "Three cars wide or extra long (about 900 sq ft)",
          price: 369,
          minutes: 120,
        },
      ],
    },
    extras: [
      {
        id: "oil-primer",
        label: "Oil spot primer",
        price: 25,
        minutes: 15,
        hint: "Sealer won't stick to oil spots without it.",
      },
      {
        id: "crack-filling",
        label: "Fill cracks before sealing",
        price: 49,
        minutes: 30,
        hint: "Cracks up to half an inch wide, up to about 25 feet in all.",
      },
    ],
    minimum: 199,
    baseMinutes: 30,
  },
  {
    id: "concrete-sealing",
    name: "Concrete driveway sealing",
    service: "driveway-and-concrete-cleaning",
    blurb:
      "Priced by the size of the driveway. The concrete must be clean and dry.",
    includes:
      "One coat of clear concrete sealer, so oil and water bead up instead of soaking in.",
    prep: "The concrete must be clean and dry: book a driveway cleaning a day or more before. Keep cars off for 24 hours after.",
    remindMonths: 24,
    measure: {
      kind: "choice",
      label: "Driveway size",
      options: [
        {
          id: "one-car",
          label: "One car wide (about 300 sq ft)",
          price: 199,
          minutes: 45,
        },
        {
          id: "two-car",
          label: "Two cars wide (about 600 sq ft)",
          price: 299,
          minutes: 75,
        },
        {
          id: "three-car",
          label: "Three cars wide or extra long (about 900 sq ft)",
          price: 399,
          minutes: 105,
        },
      ],
    },
    extras: [],
    minimum: 199,
    baseMinutes: 30,
  },
  /**
   * Dumpster area cleaning, approved by Jacob on Dec 7, 2026 from Claude's
   * research (docs/PRICING.md): $249 / $349 one time, about half on the
   * monthly plan, $75 a dumpster washed out, $50 for heavy grease. The plan
   * takes one percentage off the whole visit, so 3 or 4 dumpsters comes to
   * $181 a month (the suggestion said $179) and add-ons are 48% off too.
   * Jacob OK'd $181 on Dec 8, 2026.
   */
  {
    id: "dumpster-area-cleaning",
    name: "Dumpster area cleaning",
    service: "dumpster-area-cleaning",
    blurb:
      "Priced by how many dumpsters the enclosure holds. Bigger enclosures: send photos for a price.",
    includes:
      "The pad, enclosure walls and gates pressure washed and stains treated.",
    prep: "Please book a day right after your garbage pickup, and tell us how to get into the enclosure if it is locked.",
    remindMonths: 3,
    measure: {
      kind: "choice",
      label: "Enclosure size",
      options: [
        {
          id: "one-or-two",
          label: "1 or 2 dumpsters",
          price: 249,
          minutes: 90,
        },
        {
          id: "three-or-four",
          label: "3 or 4 dumpsters",
          price: 349,
          minutes: 135,
        },
      ],
    },
    extras: [
      {
        id: "wash-out",
        label: "Wash out the dumpsters, inside and out",
        price: 75,
        minutes: 20,
        per: { unit: "dumpster", units: "dumpsters", max: 4, default: 1 },
        hint: "Done while they are empty, right after your garbage pickup.",
      },
      {
        id: "heavy-grease",
        label: "Heavy grease, such as behind a restaurant",
        price: 50,
        minutes: 20,
        hint: "An extra degreaser on the pad before the wash.",
      },
    ],
    plans: [
      {
        id: "every-4-weeks",
        label: "Every 4 weeks",
        everyWeeks: 4,
        factor: 0.52,
      },
    ],
    minimum: 249,
    baseMinutes: 20,
  },
  {
    id: "lawn-mowing",
    name: "Lawn mowing",
    service: "yard-care-and-landscaping",
    blurb: "Priced by the size of the lawn. Save with a regular schedule.",
    includes:
      "Mowing, edging and trimming, with clippings blown off walks and the driveway.",
    prep: "Please unlock any side gates and pick up toys, hoses and dog waste from the lawn.",
    measure: {
      kind: "choice",
      label: "Lawn size",
      options: [
        {
          id: "small",
          label: "Small (up to about 2,500 sq ft)",
          price: 55,
          minutes: 45,
        },
        {
          id: "medium",
          label: "Medium (about 2,500 to 5,000 sq ft)",
          price: 70,
          minutes: 60,
        },
        {
          id: "large",
          label: "Large (about 5,000 to 8,000 sq ft)",
          price: 90,
          minutes: 90,
        },
      ],
    },
    extras: [],
    minimum: 55,
    baseMinutes: 0,
    plans: [
      { id: "weekly", label: "Every week", everyWeeks: 1, factor: 0.85 },
      {
        id: "every-2-weeks",
        label: "Every 2 weeks",
        everyWeeks: 2,
        factor: 0.9,
      },
    ],
  },
  {
    id: "yard-work",
    name: "Yard work by the hour",
    service: "yard-care-and-landscaping",
    blurb: "Leaf cleanup, weeding, trimming and mulch. You pick the hours.",
    includes:
      "Whatever you want done in the time you book: leaves, weeds, trimming, blowing and tidying.",
    prep: "Please unlock any side gates. Point out anything to leave alone, such as favorite plants.",
    measure: {
      kind: "hours",
      label: "Hours of work",
      rate: 60,
      min: 2,
      max: 8,
      default: 3,
    },
    extras: [
      {
        id: "mulch",
        label: "Bark mulch, delivered and spread",
        price: 95,
        minutes: 30,
        per: { unit: "cubic yard", units: "cubic yards", max: 10, default: 2 },
        hint: "One cubic yard covers about 100 sq ft, 3 inches deep.",
      },
      {
        id: "haul-away",
        label: "Haul away yard waste",
        price: 49,
        minutes: 20,
        per: { unit: "pickup load", units: "pickup loads", max: 3, default: 1 },
        hint: "Free if it fits in your green bin.",
      },
    ],
    minimum: 120,
    baseMinutes: 0,
    // Regular upkeep at the same hourly price; no discount was approved.
    plans: [
      {
        id: "every-2-weeks",
        label: "Every 2 weeks",
        everyWeeks: 2,
        factor: 1,
      },
      {
        id: "every-4-weeks",
        label: "Every 4 weeks",
        everyWeeks: 4,
        factor: 1,
      },
    ],
  },
  {
    id: "trash-can-cleaning",
    name: "Trash can cleaning",
    blurb:
      "Washed and deodorized at the curb. Book it for your trash pickup day.",
    includes:
      "Each can washed inside and out, deodorized and turned upside down to dry.",
    prep: "Please leave the empty cans where we can reach them, such as at the curb after pickup.",
    measure: {
      kind: "count",
      label: "Cans",
      unit: "can",
      units: "cans",
      first: trashCan.each,
      each: trashCan.each,
      min: 1,
      max: 6,
      default: 2,
      minutesEach: 10,
    },
    extras: [],
    minimum: trashCan.each,
    baseMinutes: 15,
    plans: [
      {
        id: "every-4-weeks",
        label: "Every 4 weeks",
        everyWeeks: 4,
        // $15 a can. Bay Area bin companies charge about $7.50 to $15 a bin
        // a month on a plan (Dec 2026, docs/COMPETITORS.md).
        factor: 0.75,
      },
    ],
  },
  {
    id: "dog-waste-cleanup",
    quiet: true,
    name: "Dog waste cleanup, one time",
    blurb: "The whole yard cleared once. Good before a party or a move.",
    includes: "The yard walked and every pile bagged and taken away.",
    prep: "Please unlock the gate and keep the dogs inside while we work.",
    measure: {
      kind: "count",
      label: "Dogs",
      unit: "dog",
      units: "dogs",
      first: 65,
      each: 15,
      min: 1,
      max: 5,
      default: 1,
      minutesEach: 20,
    },
    extras: [],
    minimum: 65,
    baseMinutes: 15,
  },
  {
    id: "dog-waste-pickup",
    quiet: true,
    name: "Dog waste pickup plan",
    blurb: "We come every week or every 2 weeks, on the same day.",
    includes:
      "The yard walked and every pile bagged and taken away, each visit.",
    prep: "Please unlock the gate and keep the dogs inside while we work.",
    measure: {
      kind: "count",
      label: "Dogs",
      unit: "dog",
      units: "dogs",
      first: 20,
      each: 5,
      min: 1,
      max: 5,
      default: 1,
      minutesEach: 5,
    },
    extras: [],
    minimum: 20,
    baseMinutes: 10,
    planOnly: true,
    plans: [
      { id: "weekly", label: "Every week", everyWeeks: 1, factor: 1 },
      {
        id: "every-2-weeks",
        label: "Every 2 weeks",
        everyWeeks: 2,
        factor: 1.4,
      },
    ],
  },
  {
    id: "move-in-special",
    name: "Move-in special",
    blurb:
      "Gutters, 20 windows inside and out, the dryer vent, a two-car driveway and 3 trash cans, in one visit. Less than booking each job on its own.",
    includes:
      "Gutters cleaned and downspouts checked, 20 windows washed inside and out, one dryer vent cleared, a two-car driveway pressure washed and 3 trash cans washed, with photos when we finish.",
    prep: "Please unlock side gates, keep pets in and leave the cans empty. For inside windows and the dryer vent, let us in or put a lockbox code in the notes.",
    measure: {
      kind: "home",
      perSqFt: moveInPerSqFt,
      base: moveIn.price - moveIn.upToSqFt * moveInPerSqFt[2],
      // The gutters, as for a gutter cleaning.
      minutesPer1000: 35,
      storyFactor: { 1: 1, 2: 1.3, 3: 1.6 },
    },
    extras: [
      {
        id: "more-windows",
        label: "More windows, inside and out",
        price: windowPrice.both,
        minutes: 8,
        per: { unit: "window", units: "windows", max: 60, default: 5 },
        hint: "20 are included. Count each window frame once.",
      },
      {
        id: "three-car-driveway",
        label: "Three-car driveway instead of two",
        // The difference between the two sizes in driveway-cleaning.
        price: 70,
        minutes: 30,
      },
      {
        id: "more-cans",
        label: "More trash cans",
        price: trashCan.withWash,
        minutes: 10,
        per: { unit: "can", units: "cans", max: 3, default: 1 },
        hint: "3 are included.",
      },
    ],
    minimum: moveIn.price,
    // One setup for the day, then 20 windows (160 min), the dryer vent
    // (45), the driveway (90) and 3 cans (30). The gutters add their time
    // by size, as above.
    baseMinutes: 45 + 160 + 45 + 90 + 30,
  },
  {
    id: "holiday-light-hanging",
    name: "Holiday light hanging",
    service: "holiday-light-installation",
    blurb: "We hang your own lights along the roofline, priced by the foot.",
    includes:
      "Your lights tested, hung along the roofline with plastic clips (no nails or staples), plugged in and checked.",
    prep: "Please leave your lights, cords and timer by the front door, and check that an outdoor outlet works. Unlock any side gates.",
    season: { from: "11-01", to: "12-23" },
    measure: {
      kind: "count",
      label: "Length of roofline",
      unit: "foot",
      units: "feet",
      first: holidayLights.hangPerFoot,
      each: holidayLights.hangPerFoot,
      min: 20,
      max: 500,
      default: 80,
      // About 100 feet an hour, ladder moves included.
      minutesEach: 0.6,
      hint: rooflineHint,
    },
    extras: [],
    minimum: holidayLights.hangMinimum,
    baseMinutes: 30,
  },
  {
    id: "holiday-light-takedown",
    name: "Holiday light takedown",
    service: "holiday-light-installation",
    followUp: true,
    blurb: "After the holidays, we take your lights down and pack them up.",
    includes:
      "Your lights and clips taken down, coiled, packed up and left where you choose.",
    prep: "Please leave out a box or bin for the lights, and say in the notes where to leave them.",
    season: { from: "12-26", to: "01-31" },
    measure: {
      kind: "count",
      label: "Length of roofline",
      unit: "foot",
      units: "feet",
      first: holidayLights.takeDownPerFoot,
      each: holidayLights.takeDownPerFoot,
      min: 20,
      max: 500,
      default: 80,
      minutesEach: 0.3,
      hint: rooflineHint,
    },
    extras: [],
    minimum: holidayLights.takeDownMinimum,
    baseMinutes: 20,
  },
  /* ---------- Added Dec 8, 2026 ---------- */
  {
    id: "window-screens",
    quiet: true,
    name: "Window screen repair",
    blurb:
      "Torn or worn screens fitted with new mesh, and bent or missing frames made new.",
    includes:
      "New screen mesh in each screen you book, and the screens put back in the windows.",
    prep: "Please leave the screens in the windows, or set them out where we can reach them.",
    measure: {
      kind: "count",
      label: "Screens",
      unit: "screen",
      units: "screens",
      first: 35,
      each: 35,
      min: 1,
      max: 40,
      default: 4,
      minutesEach: 15,
      hint: "More than 40? Send photos for a price.",
    },
    extras: [
      {
        id: "new-frame",
        label: "New frame for a bent or missing screen",
        price: 25,
        minutes: 15,
        per: { unit: "frame", units: "frames", max: 20, default: 1 },
        hint: "Made to fit the window, on top of the new mesh.",
      },
    ],
    minimum: 99,
    baseMinutes: 15,
  },
  {
    id: "downspout-extensions",
    quiet: true,
    name: "Downspout extensions",
    blurb:
      "An extension and a splash block on each downspout, to carry rain away from the house.",
    includes:
      "A downspout extension fitted to each downspout you book, with a splash block under the end. Parts included.",
    prep: "Please clear plants and stored things away from the bottom of each downspout.",
    measure: {
      kind: "count",
      label: "Downspouts",
      unit: "downspout",
      units: "downspouts",
      first: downspoutExtension,
      each: downspoutExtension,
      min: 1,
      max: 20,
      default: 4,
      minutesEach: 15,
      hint: "Most homes have 4 to 6. Booking a gutter cleaning? Add them to it instead.",
    },
    extras: [],
    minimum: 99,
    baseMinutes: 15,
  },
  {
    id: "fence-staining",
    quiet: true,
    name: "Fence staining",
    blurb:
      "Priced by the length of the fence, for wood fences up to 6 feet. Stain included.",
    includes:
      "One coat of wood stain on one side of the fence, with plants, paths and walls covered first.",
    prep: "The wood must be clean and dry, so book fence washing 2 or more days before. Put the stain color you want in the notes.",
    remindMonths: 24,
    measure: {
      kind: "count",
      label: "Length of fence",
      unit: "foot",
      units: "feet",
      first: 5,
      each: 5,
      min: 20,
      max: 200,
      default: 60,
      minutesEach: 3,
      hint: "Longer than 200 feet? Send photos for a price.",
    },
    extras: [
      {
        id: "both-sides",
        label: "Stain both sides",
        price: 4,
        minutes: 2.5,
        perMeasureUnit: true,
      },
    ],
    minimum: 299,
    baseMinutes: 30,
  },
  {
    id: "deck-staining",
    quiet: true,
    name: "Deck staining",
    blurb:
      "Priced by the size of the deck, for wood decks at ground level. Stain included.",
    includes:
      "One coat of wood stain on the deck boards, with the house wall, plants and paths covered first.",
    prep: "The deck must be clean, dry and cleared of furniture and pots. Put the stain color you want in the notes.",
    remindMonths: 24,
    measure: {
      kind: "count",
      label: "Deck size",
      unit: "square foot",
      units: "square feet",
      first: 2.5,
      each: 2.5,
      min: 80,
      max: 1000,
      default: 200,
      minutesEach: 0.6,
      hint: "Length times width. Bigger than 1,000 square feet? Send photos for a price.",
    },
    extras: [
      {
        id: "railings",
        label: "Stain the railings too",
        price: 6,
        minutes: 4,
        per: {
          unit: "foot of railing",
          units: "feet of railing",
          max: 100,
          default: 20,
        },
      },
    ],
    minimum: 299,
    baseMinutes: 30,
  },
  {
    id: "tv-mounting",
    quiet: true,
    name: "TV mounting",
    blurb:
      "Your TV hung on the wall, level and fixed into the studs. You supply the wall mount.",
    includes:
      "Each TV hung level on your wall mount, fixed into the wall studs or masonry, with loose cords tidied.",
    prep: "Please have the TV and its wall mount ready and the wall clear. We don't move outlets or run power inside walls.",
    measure: {
      kind: "count",
      label: "TVs",
      unit: "TV",
      units: "TVs",
      first: 129,
      each: 99,
      min: 1,
      max: 6,
      default: 1,
      minutesEach: 60,
    },
    extras: [
      {
        id: "big-tv",
        label: "TV 65 inches or bigger",
        price: 40,
        minutes: 15,
        per: { unit: "TV", units: "TVs", max: 6, default: 1 },
      },
      {
        id: "fireplace-or-masonry",
        label: "Above a fireplace, or on brick or stone",
        price: 50,
        minutes: 30,
        per: { unit: "TV", units: "TVs", max: 6, default: 1 },
      },
      {
        id: "cord-cover",
        label: "Cord cover on the wall",
        price: 35,
        minutes: 20,
        per: { unit: "TV", units: "TVs", max: 6, default: 1 },
        hint: "A slim channel on the wall that hides the cords. Nothing inside the wall.",
      },
    ],
    minimum: 129,
    baseMinutes: 15,
  },
  {
    id: "handyman-hours",
    quiet: true,
    name: "Handyman help by the hour",
    blurb:
      "Furniture assembly, light bulbs up high, smoke alarm batteries and other small jobs. You pick the hours.",
    includes:
      "The small jobs you list in the notes, done in the time you book.",
    prep: "Please list the jobs in the notes and have the furniture, bulbs, batteries or parts ready.",
    measure: {
      kind: "hours",
      label: "Hours of work",
      rate: 75,
      min: 1,
      max: 8,
      default: 2,
    },
    extras: [],
    minimum: 75,
    baseMinutes: 0,
  },
  {
    id: "trash-can-valet",
    quiet: true,
    name: "Trash can valet",
    blurb:
      "Your cans taken to the curb and brought back in, every week. Book the day before your pickup.",
    includes:
      "Your cans rolled to the curb the day before pickup, and back to their spot after pickup, every week.",
    prep: "Book the day before your pickup. In the notes, say where the cans are kept and give any gate code.",
    measure: {
      kind: "choice",
      label: "Cans",
      options: [
        { id: "up-to-3", label: "Up to 3 cans", price: 10, minutes: 10 },
        { id: "4-to-6", label: "4 to 6 cans", price: 15, minutes: 25 },
      ],
    },
    extras: [],
    minimum: 10,
    baseMinutes: 5,
    planOnly: true,
    plans: [{ id: "weekly", label: "Every week", everyWeeks: 1, factor: 1 }],
  },
];

/**
 * Built Dec 8, 2026 but not on the site yet. California's Structural Pest
 * Control Board may require a pest control license for bird exclusion work.
 * Once Jacob confirms with the board ((916) 561-8700) that he may do it
 * without one, move it into `offers` above and add "Solar panel
 * bird-proofing" to the handyman list in config/services.ts. Up to 60
 * panels, one day's work.
 */
export const onHold: Offer[] = [
  {
    id: "solar-bird-proofing",
    quiet: true,
    name: "Solar panel bird-proofing",
    blurb:
      "Mesh around the edge of your panels so pigeons can't nest underneath.",
    includes:
      "Wire mesh fitted around the edge of the panels and clipped to the panel frames, with no holes drilled in the roof. Parts included.",
    prep: "Please tell us if birds are nesting under the panels now, and unlock any side gates.",
    measure: {
      kind: "count",
      label: "Solar panels",
      unit: "panel",
      units: "panels",
      first: 35,
      each: 35,
      min: 6,
      max: 60,
      default: 16,
      minutesEach: 8,
      hint: "More than 60 panels? Send photos for a price.",
    },
    extras: [],
    minimum: 349,
    baseMinutes: 30,
  },
];

/**
 * Trip fee by travel zone, from config/zipZones (straight-line miles from
 * Newark): zone 1 up to 35, zone 2 up to 60, zone 3 up to 90, zone 4 up to
 * 125. Added once per visit.
 */
export const tripFees: Record<1 | 2 | 3 | 4, number> = {
  1: 0,
  2: 35,
  3: 65,
  4: 95,
};

/** Free quote visits and repeat plans (other than twice a year) are for homes in these zones. */
export const homeZones: (1 | 2 | 3 | 4)[] = [1];

/** Plans that repeat this often or less are open to every zone. */
export const plansEverywhereAtLeastWeeks = 26;

/**
 * Off each home when a neighbor in the same ZIP code books the same day
 * through the customer's neighbor link. 0 turns the deal off.
 */
export const neighborDiscount = 20;

/**
 * Friend referral (Jacob, Dec 4, 2026). A friend who books a job online with
 * a customer's referral link gets `friendPercent` off that job, and the
 * customer gets `referrerPercent` off their next job for each friend who
 * books. Never tie a discount to a review: Google, Yelp and the FTC forbid
 * it. null turns referrals off.
 */
export const referral: {
  friendPercent: number;
  referrerPercent: number;
} | null = { friendPercent: 10, referrerPercent: 10 };

/**
 * Second plan at the same home (approved by Jacob, Dec 5, 2026). Once a
 * home (same street address and ZIP code) has two or more repeat plans,
 * every visit of each plan costs this much less. When it is down to one
 * plan, that plan goes back to its full price. null turns it off.
 */
export const secondPlan: { percent: number } | null = { percent: 5 };

/**
 * Paying for a plan's first year up front (approved by Jacob, Dec 5, 2026,
 * at 5%). Every visit of the first year costs this much
 * less, and the whole year is paid at the first visit. Visits not done yet
 * are refunded if the plan stops. null turns it off.
 */
export const prepayYear: { percent: number } | null = { percent: 5 };

/** One kind of visit a membership covers. */
export type MembershipVisit = {
  /** An offer id above; its plan price is what the visit is worth. */
  offer: string;
  /** The plan of that offer the visits follow, e.g. "twice-a-year". */
  plan: string;
  /** For offers priced by count: how many (windows, cans). */
  qty?: number;
  /** Plain words for the page, e.g. "Gutter cleaning, twice a year". */
  label: string;
  /** A few words for texts, e.g. "gutters". */
  short: string;
};

/**
 * Home care membership: one monthly payment covers a set of visits a year.
 * Jacob approved the idea, the $109 price and the early-cancel rule on
 * Dec 5, 2026. The $125 price for homes of 2,001 to 3,000 sq ft was set the
 * same day at the same saving as the $109 size (Jacob: "whatever you think
 * is best"). People join by calling or texting, and pay Jacob each month in
 * cash or another way they agree on. Nothing is charged to a card
 * automatically, and there is no card processor. null turns it off and
 * hides the page. See docs/MEMBERSHIP.md.
 */
export const membership: {
  /**
   * Dollars a month by home size, smallest first: a home pays the price of
   * the first size it fits (square feet up to maxSqft).
   */
  sizes: { maxSqft: number; monthly: number }[];
  /** Most stories the prices cover. */
  maxStories: 1 | 2 | 3;
  visits: MembershipVisit[];
} | null = {
  sizes: [
    { maxSqft: 2000, monthly: 109 },
    { maxSqft: 3000, monthly: 125 },
  ],
  maxStories: 2,
  visits: [
    {
      offer: "gutter-cleaning",
      plan: "twice-a-year",
      label: "Gutter cleaning, twice a year",
      short: "gutters",
    },
    {
      offer: "window-cleaning",
      plan: "twice-a-year",
      qty: 20,
      label: "Window cleaning inside and out, up to 20 windows, twice a year",
      short: "windows inside and out",
    },
    {
      offer: "dryer-vent-cleaning",
      plan: "yearly",
      qty: 1,
      label: "Dryer vent cleaning, once a year",
      short: "dryer vent",
    },
    {
      offer: "trash-can-cleaning",
      plan: "every-4-weeks",
      qty: 3,
      label: "Trash can cleaning, up to 3 cans, every 4 weeks",
      short: "trash cans",
    },
  ],
};

/** Online jobs must be done by this time ("HH:MM"), so work ends in daylight. */
export const jobsDoneBy = "18:00";
