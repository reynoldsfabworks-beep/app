/**
 * Evergreen guides. All three are DRAFTS awaiting owner review.
 *
 * Draft guides are shown in local development and Vercel preview deploys
 * (with a visible "Draft" notice) but are left out of production builds
 * entirely (no page, no link, no sitemap entry). After reviewing a guide,
 * set `draft: false` and update `dateModified`.
 *
 * Writing rules: no statistics, no prices, no promises. General guidance only.
 */

export type GuideSection = {
  /** Phrase headings as real questions where it reads naturally. */
  heading: string;
  paragraphs?: string[];
  list?: string[];
  /** Render the list as numbered steps. */
  ordered?: boolean;
};

export type Guide = {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  /** 40-60 word direct answer that opens the guide. */
  answer: string;
  draft: boolean;
  /** ISO dates. dateModified is shown as "Last updated". */
  datePublished: string;
  dateModified: string;
  sections: GuideSection[];
  related: { href: string; label: string }[];
};

export const guides: Guide[] = [
  {
    slug: "how-often-to-clean-gutters-bay-area",
    title: "How often should gutters be cleaned in the Bay Area?",
    metaTitle: "How Often to Clean Gutters in the Bay Area",
    description:
      "How often Bay Area homes need gutter cleaning, why fall timing matters, and how trees change the schedule. A plain guide from Golden Gate Gutters.",
    answer:
      "Most Bay Area homes need their gutters cleaned at least once a year, ideally in early fall before the rainy season. Homes with trees nearby often need two cleanings: one in fall and one in late winter or spring. The right schedule depends on your trees, your roof and how your gutters behave in the rain.",
    draft: true, // TODO(owner): review, then set to false
    datePublished: "2026-12-03",
    dateModified: "2026-12-03",
    sections: [
      {
        heading: "Why does the Bay Area climate matter for gutter cleaning?",
        paragraphs: [
          "Most of the Bay Area's rain falls between about October and April, and the summers are long and dry. Leaves, needles and dust collect in gutters all through the dry months.",
          "Then the first real storms of fall wash that debris toward the downspouts, which is where clogs tend to form. That is why early fall, before the rains start, is the natural time for a cleaning.",
        ],
      },
      {
        heading: "How do trees change how often you should clean?",
        paragraphs: [
          "Trees near the roof are the biggest factor. Trees that drop their leaves in autumn put most of their debris in your gutters over a few weeks.",
          "Evergreen trees, such as pines, redwoods and many oaks, shed needles and leaves through much of the year, not just in fall. Needles pack tightly and can block a downspout even when the gutter looks mostly clear from the ground.",
        ],
      },
      {
        heading: "What is a sensible schedule to start with?",
        list: [
          "No trees near the roof: once a year, in early fall.",
          "A few trees nearby: twice a year, in early fall and again in late winter or spring.",
          "Heavy tree cover, or pines and other evergreens over the roof: check the gutters every few months during the rainy season and clean them as needed.",
        ],
        paragraphs: [
          "Treat this as a starting point. If your gutters overflow in a storm before the next scheduled cleaning, move the schedule up.",
        ],
      },
      {
        heading: "What signs mean you should clean sooner?",
        paragraphs: [
          "Water spilling over the gutter edge during rain, plants growing in the gutters, sagging sections and downspouts that barely drip are all signs the gutters need attention now, whatever the calendar says.",
        ],
      },
      {
        heading: "Do gutter guards change the schedule?",
        paragraphs: [
          "Guards can reduce how much debris gets into the gutters, so you may be able to clean less often. They do not remove the need entirely: fine debris and needles can still build up on top of or under the guard, so plan on periodic checks.",
        ],
      },
    ],
    related: [
      { href: "/guides/signs-of-clogged-gutters", label: "Signs of clogged gutters" },
      { href: "/guides/rainy-season-gutter-checklist", label: "Getting your home ready for the rainy season" },
      { href: "/services/gutter-cleaning", label: "Our gutter cleaning service" },
    ],
  },
  {
    slug: "signs-of-clogged-gutters",
    title: "What are the signs of clogged gutters?",
    metaTitle: "Signs of Clogged Gutters: What to Look For",
    description:
      "Six signs of clogged or overflowing gutters you can spot from the ground, and what to do about them. A plain guide for Bay Area homeowners.",
    answer:
      "The clearest sign of clogged gutters is water spilling over the edge when it rains. Other signs include plants growing in the gutters, sagging sections, water stains or washed-out soil below the gutters, and downspouts that barely drip during a storm. If you notice one or more, it is worth having the gutters checked.",
    draft: true, // TODO(owner): review, then set to false
    datePublished: "2026-12-03",
    dateModified: "2026-12-03",
    sections: [
      {
        heading: "Is water spilling over the edge of your gutters when it rains?",
        paragraphs: [
          "This is the most reliable sign. When debris blocks the gutter or downspout, water backs up and pours over the front edge instead of draining. Watch your gutters during a steady rain, especially at the corners and near downspouts.",
        ],
      },
      {
        heading: "Are plants or moss growing in your gutters?",
        paragraphs: [
          "Seedlings, grass or moss in a gutter mean soil-like debris has been sitting there long enough to hold water. You can often spot green tufts along the gutter line from the street.",
        ],
      },
      {
        heading: "Are your gutters sagging or pulling away from the house?",
        paragraphs: [
          "Wet leaves and sediment are heavy. A gutter that dips in the middle or leans away from the roof edge may be holding more debris and water than it should. Sagging can also mean a hanger or fastener has come loose, so mention it when you ask for a cleaning.",
        ],
      },
      {
        heading: "Do you see water stains or washed-out soil below the gutters?",
        paragraphs: [
          "Streaks on siding, peeling paint on trim, or a line of bare or splashed soil directly under the gutter edge are signs that water has been coming over the top rather than going down the downspouts.",
        ],
      },
      {
        heading: "Do your downspouts drip slowly, or not at all, during rain?",
        paragraphs: [
          "During a steady rain, a working downspout should carry a steady flow. If it only trickles while the gutter above is full, there is likely a clog in the downspout or where the gutter drains into it.",
        ],
      },
      {
        heading: "Has it been more than a year since the last cleaning?",
        paragraphs: [
          "Even without obvious signs, most gutters collect enough debris in a year to be worth cleaning, especially with trees nearby.",
        ],
      },
      {
        heading: "How can you check your gutters safely?",
        list: [
          "Look from the ground during or right after a rain.",
          "Walk around the house and check below each gutter run and downspout outlet.",
          "Use binoculars, or your phone's camera zoom, to look along the gutter line.",
          "Avoid climbing onto the roof. If you use a ladder, set it on firm, level ground and have someone with you.",
        ],
      },
    ],
    related: [
      { href: "/guides/how-often-to-clean-gutters-bay-area", label: "How often to clean gutters in the Bay Area" },
      { href: "/faq", label: "Gutter cleaning FAQ" },
      { href: "/quote", label: "Request a quote" },
    ],
  },
  {
    slug: "rainy-season-gutter-checklist",
    title: "How do you get your home ready for the rainy season?",
    metaTitle: "Rainy Season Gutter Checklist for Bay Area Homes",
    description:
      "A simple checklist for getting your Bay Area home's gutters and downspouts ready before the rainy season starts.",
    answer:
      "To get your Bay Area home ready for the rainy season, clean your gutters in early fall, make sure every downspout drains freely and carries water away from the foundation, and look for loose or sagging sections. A quick check now helps you avoid overflowing gutters in the first big storm.",
    draft: true, // TODO(owner): review, then set to false
    datePublished: "2026-12-03",
    dateModified: "2026-12-03",
    sections: [
      {
        heading: "When does the Bay Area rainy season start?",
        paragraphs: [
          "The rainy season generally runs from about October through April. The timing of the first significant storm changes from year to year, so it is safest to have gutters ready by early October.",
        ],
      },
      {
        heading: "What should be on your rainy season checklist?",
        ordered: true,
        list: [
          "Clean the gutters. Clear leaves, needles and sediment from every run, including corners and the areas around downspouts.",
          "Make sure each downspout flows. Water should come out the bottom freely, not back up into the gutter.",
          "Check where the water goes. Downspout outlets should send water away from the foundation, for example with an extension or splash block.",
          "Look for loose or sagging sections. Note any gutters that dip, lean away from the roof edge or drip at the seams.",
          "Clear area drains. If downspouts empty into ground drains, make sure the grates are free of leaves.",
          "Look at overhanging branches. Branches over the roof add debris all season. Large trees are a job for a qualified tree professional.",
        ],
      },
      {
        heading: "What should you watch for during the first storm?",
        paragraphs: [
          "The first steady rain is a free test. Walk around the house and look for water spilling over the gutters, downspouts that barely drip and puddles forming near the foundation. Any of these is a sign something needs attention.",
        ],
      },
      {
        heading: "Should you do it yourself or hire help?",
        paragraphs: [
          "Plenty of homeowners handle a single-story house themselves. For two-story homes, steep roofs or anyone not comfortable on a ladder, hiring help is the safer choice.",
        ],
      },
    ],
    related: [
      { href: "/guides/how-often-to-clean-gutters-bay-area", label: "How often to clean gutters in the Bay Area" },
      { href: "/guides/signs-of-clogged-gutters", label: "Signs of clogged gutters" },
      { href: "/services/gutter-cleaning", label: "Our gutter cleaning service" },
    ],
  },
];

/**
 * Drafts are visible everywhere except production builds.
 * Override with SHOW_DRAFT_CONTENT=true|false.
 */
type Env = Record<string, string | undefined>;

export function showDrafts(env: Env = process.env): boolean {
  if (env.SHOW_DRAFT_CONTENT === "true") return true;
  if (env.SHOW_DRAFT_CONTENT === "false") return false;
  return env.VERCEL_ENV !== "production";
}

export function publishedGuides(env?: Env): Guide[] {
  const drafts = showDrafts(env);
  return guides.filter((g) => drafts || !g.draft);
}

export function getGuide(slug: string, env?: Env): Guide | undefined {
  return publishedGuides(env).find((g) => g.slug === slug);
}
