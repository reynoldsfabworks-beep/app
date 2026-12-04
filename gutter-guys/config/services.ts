/**
 * The services you offer. One file, one list.
 *
 * Set `enabled: false` (or delete the entry) for anything you do not offer.
 * Disabled services disappear everywhere: pages, menus, the estimator, the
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
  icon: "gutter" | "downspout" | "wrench" | "guard" | "roof" | "toolbox";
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
  },
  {
    slug: "downspout-flushing",
    name: "Downspout Flushing",
    noun: "downspout flushing",
    enabled: true, // TODO(owner): confirm you offer this
    summary: "Clogs found and cleared inside downspouts and elbows.",
    icon: "downspout",
  },
  {
    slug: "gutter-repair",
    name: "Gutter Repair",
    noun: "gutter repair",
    enabled: true, // TODO(owner): confirm you offer this
    summary: "Sagging runs, leaky seams and loose downspouts put right.",
    icon: "wrench",
  },
  {
    slug: "gutter-guard-installation",
    name: "Gutter Guard Installation",
    noun: "gutter guard installation",
    enabled: true, // TODO(owner): confirm you offer this
    summary: "Covers that keep big leaves out of your gutters.",
    icon: "guard",
  },
  {
    slug: "roof-edge-debris-removal",
    name: "Roof-Edge Debris Removal",
    noun: "roof-edge debris removal",
    enabled: true, // TODO(owner): confirm you offer this
    summary:
      "Debris cleared from roof edges and valleys before it hits the gutter.",
    icon: "roof",
  },
];

export const enabledServices = services.filter((s) => s.enabled);

export type HandymanTask = {
  name: string;
  /** One short sentence: what the job is. No promises the owner has not made. */
  description: string;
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
    "Home repairs, pressure washing, yard work, lighting, gates and garage doors, and more.",
  icon: "toolbox" as const,
  groups: [
    {
      name: "Repairs and maintenance",
      tasks: [
        {
          name: "Basic home repairs and maintenance",
          description: "Small fixes and upkeep around the house.",
        },
        {
          name: "Gate repair and maintenance",
          description:
            "Gates and gate openers of all kinds. LiftMaster certified.",
        },
        {
          name: "Garage door repair and maintenance",
          description: "Repair and upkeep for garage doors and openers.",
        },
        {
          name: "Welding repairs",
          description: "Welding repairs on metal around the home and yard.",
        },
        {
          name: "Driveway coating and sealcoating",
          description: "Coating and sealing to protect your driveway.",
        },
      ],
    },
    {
      name: "Outside cleaning",
      tasks: [
        {
          name: "Pressure washing",
          description: "Driveways, walkways, patios and other hard surfaces.",
        },
        {
          name: "Soft washing",
          description:
            "Low-pressure washing for surfaces that high pressure can damage.",
        },
        {
          name: "Fence soft washing",
          description: "Low-pressure cleaning for fences.",
        },
        {
          name: "Solar panel cleaning",
          description: "Dust and grime washed off your solar panels.",
        },
      ],
    },
    {
      name: "Yard work",
      tasks: [
        {
          name: "Lawn care and yard work",
          description: "Mowing, cleanup and general yard work.",
        },
        {
          name: "Stump grinding",
          description: "Tree stumps ground down below the surface.",
        },
        {
          name: "Junk removal",
          description: "Unwanted junk and debris hauled away.",
        },
      ],
    },
    {
      name: "Lighting",
      tasks: [
        {
          name: "Christmas light installation",
          description: "Holiday lights put up for the season.",
        },
        {
          name: "Permanent lighting installation",
          description: "Lighting installed on your home to use all year.",
        },
      ],
    },
    {
      name: "Mechanical repair",
      tasks: [
        {
          name: "Small engine repair",
          description: "Mowers, trimmers, blowers and other small engines.",
        },
        // Car repair was removed on Jacob's decision (Dec 4, 2026). It needs
        // Bureau of Automotive Repair registration; see docs/LEGAL_REVIEW.md.
        {
          name: "Other small mechanical repairs",
          description:
            "Equipment and small machines around the house. Describe it and ask. We do not repair cars.",
        },
      ],
    },
  ] as HandymanGroup[],
};

/** Every handyman job, in one flat list. */
export const handymanTasks = handyman.groups.flatMap((g) => g.tasks);

export function getService(slug: string): ServiceConfig | undefined {
  return enabledServices.find((s) => s.slug === slug);
}
