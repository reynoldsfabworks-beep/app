/**
 * Services. Only confirmed services get a page, a nav link and JSON-LD.
 * Adding a service = adding an entry here with confirmed: true
 * (plus its 40-60 word answer and meta description).
 */

export type Service = {
  slug: string;
  name: string;
  /** Short noun phrase used in sentences, e.g. "gutter cleaning". */
  shortName: string;
  confirmed: boolean;
  metaTitle: string;
  metaDescription: string;
  /** H1 on the service page. */
  heading: string;
  /** 40-60 word direct answer that opens the page. */
  answer: string;
  /** What the job includes. Only list what you actually do. */
  includes: string[];
  /** Plain steps from first contact to clean gutters. */
  steps: { title: string; body: string }[];
};

export const services: Service[] = [
  {
    slug: "gutter-cleaning",
    name: "Gutter Cleaning",
    shortName: "gutter cleaning",
    confirmed: true,
    metaTitle: "Residential Gutter Cleaning in the Bay Area",
    metaDescription:
      "Residential gutter cleaning in the San Francisco Bay Area. Golden Gate Gutters clears leaves and debris from your gutters. Request a quote or call (510) 371-4872.",
    heading: "Residential gutter cleaning in the Bay Area",
    answer:
      "Gutter cleaning means clearing the leaves, needles and other debris that build up in your rain gutters so water can drain the way it should. Golden Gate Gutters cleans gutters on homes around the San Francisco Bay Area. Send a few details about your home and we will follow up with a quote.",
    // TODO(owner): list everything a standard cleaning includes
    // (e.g. bagging and hauling debris away, flushing downspouts, a quick
    // photo of the finished gutters). Only list what you actually do.
    includes: [
      "Removing leaves, pine needles and other debris from the gutter channels",
    ],
    steps: [
      {
        title: "Tell us about your home",
        body: "Share your address or ZIP code, how many stories your home has and when you would like the work done.",
      },
      {
        title: "Get your quote",
        body: "We follow up to confirm the details and give you a quote. Cost depends on the size, height and condition of your gutters.",
      },
      {
        title: "Pick a time",
        body: "Choose a time that works for you, and we clear your gutters so rain can drain the way it should.",
      },
    ],
  },
  // TODO(owner): add other services only once confirmed, e.g. downspout
  // clearing. Add "downspout clearing" to keywords.ts at the same time.
];

export const confirmedServices = services.filter((s) => s.confirmed);

export function getService(slug: string) {
  return confirmedServices.find((s) => s.slug === slug);
}
