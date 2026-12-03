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
    summary: "Leaves, needles and grit cleared out so rain runs to the downspouts.",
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
    summary: "Debris cleared from roof edges and valleys before it hits the gutter.",
    icon: "roof",
  },
];

export const enabledServices = services.filter((s) => s.enabled);

export type HandymanTask = {
  name: string;
  /** One or two sentences: what you do and what the customer should know. */
  description: string;
};

/**
 * Handyman work and other home care needs: a section on the services page,
 * a card on the home page and a choice on the quote form.
 *
 * TODO(owner): list the handyman jobs you take on in `tasks`. Each one shows
 * as a card. Until then the section invites people to describe their job.
 * Before listing jobs, read docs/LEGAL_REVIEW.md (California contractor
 * license rules decide which jobs you can advertise and how).
 */
export const handyman = {
  enabled: true,
  slug: "handyman",
  name: "Handyman Work",
  noun: "handyman work",
  summary: "Small repairs and odd jobs around the house. Tell us what you need.",
  icon: "toolbox" as const,
  tasks: [] as HandymanTask[],
};

export function getService(slug: string): ServiceConfig | undefined {
  return enabledServices.find((s) => s.slug === slug);
}
