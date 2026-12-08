/**
 * The services you offer. One file, one list.
 *
 * Set `enabled: false` (or delete the entry) for anything you do not offer.
 * Disabled services disappear everywhere: pages, menus, the price table, the
 * quote form, structured data, the sitemap and llms.txt.
 *
 * Page copy for each service lives in src/content/services.ts.
 */

export type ServiceConfig = {
  slug: string;
  name: string;
  /** Lowercase name for use in sentences. */
  noun: string;
  enabled: boolean;
  /** One line for cards and menus. */
  summary: string;
  icon:
    | "gutter"
    | "downspout"
    | "wrench"
    | "guard"
    | "roof"
    | "toolbox"
    | "vent"
    | "spray"
    | "solar"
    | "window"
    | "driveway"
    | "leaf"
    | "dumpster";
  /**
   * Groups the services page: gutter work, driveways and concrete, or other
   * cleaning around the home.
   */
  group: "gutters" | "concrete" | "yard" | "home";
  /** A shorter name for lists of everything offered, e.g. "dryer vents". */
  short?: string;
  /** Extra search phrases for this service, e.g. "pressure washing". */
  keywords?: string[];
  /**
   * For businesses, HOAs and apartments rather than homes: left out of the
   * "for homes" lists on the home and services pages.
   */
  forBusinesses?: boolean;
};

export const services: ServiceConfig[] = [
  {
    slug: "gutter-cleaning",
    name: "Gutter Cleaning",
    noun: "gutter cleaning",
    enabled: true,
    summary:
      "Leaves, needles and grit cleared out so rain runs to the downspouts.",
    icon: "gutter",
    group: "gutters",
  },
  {
    slug: "downspout-flushing",
    name: "Downspout Flushing",
    noun: "downspout flushing",
    enabled: true,
    summary: "Clogs found and cleared inside downspouts and elbows.",
    icon: "downspout",
    group: "gutters",
  },
  {
    slug: "gutter-repair",
    name: "Gutter Repair",
    noun: "gutter repair",
    enabled: true,
    summary: "Sagging runs, leaky seams and loose downspouts put right.",
    icon: "wrench",
    group: "gutters",
  },
  {
    slug: "gutter-guard-installation",
    name: "Gutter Guard Installation",
    noun: "gutter guard installation",
    enabled: true,
    summary: "Covers that keep big leaves out of your gutters.",
    icon: "guard",
    group: "gutters",
  },
  {
    slug: "roof-edge-debris-removal",
    name: "Roof-Edge Debris Removal",
    noun: "roof-edge debris removal",
    enabled: true,
    summary:
      "Debris cleared from roof edges and valleys before it hits the gutter.",
    icon: "roof",
    group: "gutters",
  },
  // Added Dec 4, 2026 at Jacob's request. See docs/LEGAL_REVIEW.md section 14.
  {
    slug: "window-cleaning",
    name: "Window Cleaning",
    noun: "window cleaning",
    short: "windows",
    enabled: true,
    summary:
      "Glass, frames and sills cleaned inside and out, with screens and tracks if you like.",
    icon: "window",
    group: "home",
    keywords: [
      "window washing",
      "window cleaners",
      "screen cleaning",
      "outside window cleaning",
    ],
  },
  {
    slug: "dryer-vent-cleaning",
    name: "Dryer Vent Cleaning",
    noun: "dryer vent cleaning",
    short: "dryer vents",
    enabled: true,
    summary: "Lint cleared from the vent duct so your dryer can breathe.",
    icon: "vent",
    group: "home",
  },
  {
    slug: "soft-washing",
    name: "Soft Washing",
    noun: "soft washing",
    enabled: true,
    summary: "Low-pressure washing for siding, stucco and wooden fences.",
    icon: "spray",
    group: "home",
  },
  {
    slug: "solar-panel-cleaning",
    name: "Solar Panel Cleaning",
    noun: "solar panel cleaning",
    short: "solar panels",
    enabled: true,
    summary: "Dust, pollen and bird droppings washed off your panels.",
    icon: "solar",
    group: "home",
  },
  // Its own section on the services page (Jacob, Dec 4, 2026).
  {
    slug: "driveway-and-concrete-cleaning",
    name: "Driveway and Concrete Cleaning",
    noun: "driveway and concrete cleaning",
    short: "driveways and concrete",
    enabled: true,
    summary:
      "Pressure washing, oil and rust stain removal, and sealing for driveways, walkways and patios.",
    icon: "driveway",
    group: "concrete",
    keywords: [
      "pressure washing",
      "driveway cleaning",
      "concrete cleaning",
      "oil stain removal",
      "driveway sealcoating",
    ],
  },
  // Its own section on the services page (Jacob, Dec 4, 2026).
  {
    slug: "yard-care-and-landscaping",
    name: "Yard Care and Landscaping",
    noun: "yard care and landscaping",
    short: "yard care",
    enabled: true,
    summary:
      "Mowing, trimming, weeding, fresh mulch, and leaf blowing and removal.",
    icon: "leaf",
    group: "yard",
    keywords: [
      "landscaping",
      "lawn mowing",
      "yard cleanup",
      "leaf removal",
      "leaf cleanup",
      "weed pulling",
      "mulching",
    ],
  },
  // Added Dec 6, 2026 (Jacob). Set prices approved Dec 7, 2026: the
  // `dumpster-area-cleaning` offer in config/offers.ts.
  {
    slug: "dumpster-area-cleaning",
    name: "Dumpster Area Cleaning",
    noun: "dumpster area cleaning",
    short: "dumpster areas",
    enabled: true,
    summary:
      "Pressure washing dumpsters, dumpster pads and trash enclosures for businesses, HOAs and apartments.",
    icon: "dumpster",
    group: "home",
    forBusinesses: true,
    keywords: [
      "dumpster cleaning",
      "dumpster washing",
      "dumpster pad cleaning",
      "dumpster enclosure cleaning",
      "trash enclosure cleaning",
      "dumpster corral cleaning",
      "dumpster space cleaning",
      "commercial pressure washing",
    ],
  },
];

export const enabledServices = services.filter((s) => s.enabled);

/**
 * The services shown as cards on the home page, in order (plus the handyman
 * card). Every service is on the services page either way.
 */
export const homePageServices = [
  "gutter-cleaning",
  "window-cleaning",
  "gutter-guard-installation",
  "dryer-vent-cleaning",
  "soft-washing",
  "solar-panel-cleaning",
  "driveway-and-concrete-cleaning",
  "yard-care-and-landscaping",
];

export type HandymanTask = {
  name: string;
  /** One short sentence: what the job is. No promises the owner has not made. */
  description: string;
  /** Offer id in config/offers.ts: shows its starting price and a booking link. */
  offer?: string;
  /**
   * Taken when booked, but not advertised (Jacob, Dec 8, 2026: "put them on
   * the back burner"). Still listed on the services page, after the jobs
   * that are advertised, but left out of search keywords, structured data
   * and llms.txt. Delete the line to advertise it again.
   */
  quiet?: boolean;
};

export type HandymanGroup = { name: string; tasks: HandymanTask[] };

/**
 * Handyman work and other home care needs: a section on the services page,
 * a card on the home page and a choice on the quote form. Each group shows
 * as a card listing its jobs. Delete a line to stop offering that job.
 *
 * The list is Jacob's own (December 2026). The one-line descriptions were
 * written for the site; correct any that do not match how you work. Before
 * adding jobs, read docs/LEGAL_REVIEW.md sections 1 and 14: some of these
 * have their own California rules (junk hauling, wash water).
 */
export const handyman = {
  enabled: true,
  slug: "handyman",
  name: "Handyman Work",
  noun: "handyman work",
  summary:
    "Trash cans, heavy equipment, sidewalks, graffiti, roof moss, holiday lights and other jobs.",
  icon: "toolbox" as const,
  groups: [
    {
      name: "Repairs and maintenance",
      tasks: [
        {
          name: "Basic home repairs and maintenance",
          quiet: true,
          description: "Small fixes and upkeep around the house.",
        },
        {
          name: "Gate repair and maintenance",
          quiet: true,
          description:
            "Gates and gate openers of all kinds. Trained by Encon Electronics.",
        },
        {
          name: "Garage door repair and maintenance",
          quiet: true,
          description: "Repair and upkeep for garage doors and openers.",
        },
        {
          name: "Mailbox repair and replacement",
          quiet: true,
          description:
            "Leaning posts straightened, broken doors and flags fixed, and worn-out mailboxes replaced.",
        },
        // Added Dec 8, 2026 (Jacob). Quoted, no set price.
        {
          name: "Curb address painting",
          quiet: true,
          description:
            "Your house number painted on the curb, so visitors, deliveries and emergency crews can find your home.",
        },
        // Added Dec 8, 2026 (Jacob), with set prices in config/offers.ts.
        {
          name: "Downspout extensions and splash blocks",
          quiet: true,
          description:
            "Extensions and splash blocks that carry rain away from the foundation.",
          offer: "downspout-extensions",
        },
        {
          name: "Fence staining",
          quiet: true,
          description:
            "Wood fences stained after washing, to bring back the color.",
          offer: "fence-staining",
        },
        {
          name: "Deck staining",
          quiet: true,
          description:
            "Ground-level wood decks stained, with the railings if you like.",
          offer: "deck-staining",
        },
        {
          name: "Welding repairs",
          quiet: true,
          description: "Welding repairs on metal around the home and yard.",
        },
      ],
    },
    {
      name: "Outside cleaning",
      tasks: [
        // Soft washing, solar panels and driveway and concrete work
        // (pressure washing, stain removal, sealcoating) have their own
        // pages now, in the list above.
        {
          name: "Trash can cleaning",
          description: "Garbage, recycling and green bins washed out.",
          offer: "trash-can-cleaning",
        },
        // Added Dec 8, 2026 (Jacob). Quoted, no set price.
        {
          name: "Heavy equipment cleaning",
          description:
            "Mud, dirt and grease washed off excavators, tractors, skid steers and other machines.",
        },
        // Added Dec 8, 2026 (Jacob). Quoted, no set price. Moss is removed
        // by hand only: spraying a moss killer for pay needs a pest control
        // business license (docs/LEGAL_REVIEW.md).
        {
          name: "Sidewalk and parking lot washing",
          description:
            "Gum and grime pressure washed off sidewalks, walkways and parking lots at shops, offices and apartments.",
        },
        {
          name: "Graffiti removal",
          description:
            "Spray paint and marker cleaned off walls, fences, doors and signs. Some rough surfaces may keep a faint shadow.",
        },
        {
          name: "Roof moss removal",
          description:
            "Moss brushed off the roof by hand and hauled away, with the gutters cleared of what falls in.",
        },
      ],
    },
    // Added Dec 8, 2026 (Jacob), with set prices in config/offers.ts.
    {
      name: "Small jobs around the house",
      tasks: [
        {
          name: "Window screen repair",
          quiet: true,
          description:
            "Torn screens fitted with new mesh, and bent or missing frames made new.",
          offer: "window-screens",
        },
        {
          name: "TV mounting",
          quiet: true,
          description:
            "TVs hung level on the wall on your mount, with the cords tidied.",
          offer: "tv-mounting",
        },
        {
          name: "Furniture assembly",
          quiet: true,
          description:
            "Flat-pack furniture, shelves and outdoor sets put together.",
          offer: "handyman-hours",
        },
        {
          name: "Light bulbs and smoke alarm batteries",
          quiet: true,
          description:
            "Bulbs changed in high ceilings and outdoor fixtures, and smoke and carbon monoxide alarm batteries replaced.",
          offer: "handyman-hours",
        },
        {
          name: "Trash can valet",
          quiet: true,
          description:
            "Your cans taken to the curb and brought back in, every week.",
          offer: "trash-can-valet",
        },
      ],
    },
    {
      name: "Yard work",
      tasks: [
        {
          name: "Stump grinding",
          quiet: true,
          description: "Tree stumps ground down below the surface.",
        },
        {
          name: "Junk removal",
          quiet: true,
          description: "Unwanted junk and debris hauled away.",
        },
        {
          name: "Dog waste pickup",
          quiet: true,
          description: "Dog waste picked up from your yard, bagged and binned.",
        },
      ],
    },
    {
      name: "Lighting",
      tasks: [
        {
          name: "Christmas light installation",
          description:
            "Your own holiday lights hung along the roofline, and taken down after the holidays.",
        },
        {
          name: "Permanent lighting installation",
          quiet: true,
          description: "Lighting installed on your home to use all year.",
        },
      ],
    },
    {
      name: "Mechanical repair",
      tasks: [
        {
          name: "Small engine repair",
          quiet: true,
          description: "Mowers, trimmers, blowers and other small engines.",
        },
        // Car repair was removed on Jacob's decision (Dec 4, 2026). It needs
        // Bureau of Automotive Repair registration; see docs/LEGAL_REVIEW.md.
        {
          name: "Other small mechanical repairs",
          quiet: true,
          description:
            "Equipment and small machines around the house. Describe it and ask.",
        },
      ],
    },
  ] as HandymanGroup[],
};

/** Every handyman job, in one flat list. */
export const handymanTasks = handyman.groups.flatMap((g) => g.tasks);

/** The handyman jobs that are advertised (not `quiet`). */
export const advertisedTasks = handymanTasks.filter((t) => !t.quiet);

export function getService(slug: string): ServiceConfig | undefined {
  return enabledServices.find((s) => s.slug === slug);
}
