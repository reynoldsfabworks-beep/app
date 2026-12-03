/**
 * Per-page copy: <title>, meta description, H1 and the 40-60 word direct
 * answer that opens each page. Tests check the word counts and that titles
 * and descriptions are unique.
 */
import { business } from "./business";

const phone = business.phone.display;

export type PageCopy = {
  path: string;
  /** Used in <title>. The site name is appended by the title template unless absoluteTitle is set. */
  title: string;
  absoluteTitle?: boolean;
  description: string;
  heading: string;
  /** 40-60 word direct answer. */
  answer: string;
};

export const pages = {
  home: {
    path: "/",
    title: "Golden Gate Gutters | Bay Area Gutter Cleaning",
    absoluteTitle: true,
    description: `Residential gutter cleaning in the San Francisco Bay Area. Golden Gate Gutters clears clogged and overflowing gutters. Request a quote or call ${phone}.`,
    heading: "Clear gutters for Bay Area homes",
    answer: `Golden Gate Gutters cleans gutters for homes around the San Francisco Bay Area. We remove the leaves, needles and debris that clog gutters and cause overflow, so rain can drain the way it should. Tell us a little about your home to request a quote, or call ${phone}.`,
  },
  serviceArea: {
    path: "/service-area",
    title: "Gutter Cleaning Service Area",
    description: `Where Golden Gate Gutters cleans gutters in the San Francisco Bay Area. Check your ZIP code, request a quote, or call ${phone}.`,
    heading: "Where do we clean gutters?",
    answer: `Golden Gate Gutters cleans gutters for homes around the San Francisco Bay Area. Enter your ZIP code below to check whether we serve your street, or send your details with a quote request and we will let you know. You can also call ${phone} and ask.`,
  },
  faq: {
    path: "/faq",
    title: "Gutter Cleaning FAQ",
    description:
      "Straight answers about gutter cleaning in the Bay Area: how often to clean gutters, what it costs, when to book and how to spot clogged gutters.",
    heading: "Gutter cleaning questions, answered",
    answer: `Here are straight answers to common questions Bay Area homeowners have about gutter cleaning: how often to clean, what it costs, when to schedule and how to spot a clog. If your question is not here, call Golden Gate Gutters at ${phone}.`,
  },
  guides: {
    path: "/guides",
    title: "Gutter Care Guides for Bay Area Homeowners",
    description:
      "Plain-language guides to gutter maintenance in the Bay Area: how often to clean gutters, signs of clogged gutters and preparing for the rainy season.",
    heading: "Gutter care guides",
    answer:
      "These guides cover the basics of gutter care in the Bay Area: how often to clean your gutters, how to spot a clog and how to get your home ready for the rainy season. They are written in plain language for homeowners by Golden Gate Gutters.",
  },
  about: {
    path: "/about",
    title: "About Golden Gate Gutters",
    description: `Golden Gate Gutters is a residential gutter cleaning business serving the San Francisco Bay Area. See our business facts or call ${phone}.`,
    heading: "About Golden Gate Gutters",
    answer: `Golden Gate Gutters is a residential gutter cleaning business serving homes around the San Francisco Bay Area. We keep things simple: you tell us about your home, we follow up with a quote, and we clear your gutters so rain can drain the way it should. Call ${phone} with any questions.`,
  },
  quote: {
    path: "/quote",
    title: "Request a Gutter Cleaning Quote",
    description: `Request a residential gutter cleaning quote from Golden Gate Gutters in three short steps, or call ${phone}. Serving the San Francisco Bay Area.`,
    heading: "Request a gutter cleaning quote",
    answer: `Request a gutter cleaning quote from Golden Gate Gutters in three short steps: tell us where your home is, what kind of home it is, when you would like the work done and how to reach you. We will follow up with a quote. Prefer to talk? Call ${phone}.`,
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy",
    description:
      "How Golden Gate Gutters handles the information you send through our quote form, and how to contact us about it.",
    heading: "Privacy policy",
    answer:
      "Golden Gate Gutters only collects the details you choose to send us, such as your name, contact information and address, so we can respond to your quote request. We do not sell your information. This page explains what we collect, why we collect it, and how to reach us about it.",
  },
} satisfies Record<string, PageCopy>;

const regionPhrase: Record<string, string> = {
  "East Bay": ", in the East Bay",
  "South Bay": ", in the South Bay",
  Peninsula: ", on the Peninsula",
  "San Francisco": "",
};

/** Copy for a generated city page. */
export function cityPageCopy(city: { name: string; slug: string; region: string }): PageCopy {
  return {
    path: `/service-area/${city.slug}`,
    title: `Gutter Cleaning in ${city.name}, CA`,
    description: `Residential gutter cleaning in ${city.name}, CA. Golden Gate Gutters clears clogged and overflowing gutters. Request a quote or call ${phone}.`,
    heading: `Gutter cleaning in ${city.name}`,
    answer: `Golden Gate Gutters cleans gutters for homes in ${city.name}${regionPhrase[city.region] ?? ""}. We clear the leaves, needles and other debris that clog gutters, so rain can drain the way it should. Send a few details about your home and we will follow up with a quote, or call ${phone}.`,
  };
}
