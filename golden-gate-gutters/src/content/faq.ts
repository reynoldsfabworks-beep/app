/**
 * FAQ content. Answers are plain and cautious: no prices, speeds,
 * guarantees or credentials unless they are set in business.ts.
 *
 * `showOn` controls where each question appears besides /faq.
 * Every FAQ shown on a page is also included in that page's FAQPage JSON-LD.
 */
import { business, type Business } from "./business";
import { confirmedCities, formatList } from "@/lib/cities";
import { isLivePath } from "@/lib/nav";

export const faqLastUpdated = "2026-12-03";

export type FaqItem = {
  id: string;
  question: string;
  answer: string[];
  /** Optional internal link shown under the answer. */
  link?: { href: string; label: string };
  showOn: ("home" | "service" | "city")[];
};

export function getFaqs(b: Business = business): FaqItem[] {
  const phone = b.phone.display;
  const cities = confirmedCities(b);

  const items: (FaqItem | null)[] = [
    {
      id: "how-often",
      question: "How often should gutters be cleaned in the Bay Area?",
      answer: [
        "Most Bay Area homes do well with a gutter cleaning at least once a year, ideally in the fall before the rainy season starts.",
        "Homes under or near trees often need cleaning twice a year, or more if the trees drop leaves or needles over a long season. If your gutters overflow when it rains, they are due, whatever the calendar says.",
      ],
      link: { href: "/guides/how-often-to-clean-gutters-bay-area", label: "Read the guide: how often to clean gutters in the Bay Area" },
      showOn: ["home", "service", "city"],
    },
    {
      id: "cost",
      question: "What does gutter cleaning cost?",
      answer: b.pricing
        ? [b.pricing, `For an exact quote, send a few details about your home or call ${phone}.`]
        : [
            "The cost of gutter cleaning depends on your home's size, its height (how many stories), and how much debris is in the gutters.",
            `We give quotes after a few details about your home. Request a quote online or call ${phone}, and we will follow up with a price for your home.`,
          ],
      link: { href: "/quote", label: "Request a quote" },
      showOn: ["home", "service", "city"],
    },
    {
      id: "best-time",
      question: "When is the best time to clean gutters in the Bay Area?",
      answer: [
        "Fall, before the rains start. The Bay Area's rainy season generally runs from about October through April, and many trees drop their leaves in autumn.",
        "A cleaning in early fall clears the way before the first big storms. If you have a lot of trees, a second cleaning in late winter or spring catches what fell during the season.",
      ],
      link: { href: "/guides/rainy-season-gutter-checklist", label: "Read the guide: getting your home ready for the rainy season" },
      showOn: ["service"],
    },
    {
      id: "signs",
      question: "How do I know if my gutters are clogged?",
      answer: [
        "Common signs include water spilling over the edge of the gutter when it rains, plants or moss growing in the gutter, gutters that sag or pull away from the house, stains or worn soil directly below the gutters, and downspouts that drip slowly or not at all during rain.",
        "Our gutter health check on the home page walks through these questions.",
      ],
      link: { href: "/guides/signs-of-clogged-gutters", label: "Read the guide: signs of clogged gutters" },
      showOn: ["home"],
    },
    {
      id: "skip-cleaning",
      question: "What happens if gutters are not cleaned?",
      answer: [
        "When gutters clog, rainwater spills over the edge instead of draining through the downspouts. Over time that can stain siding, wear away soil and plantings next to the house, and keep wood trim wet.",
        "Heavy, wet debris can also weigh gutters down. Regular cleaning helps rain go where it is meant to.",
      ],
      showOn: [],
    },
    {
      id: "gutter-guards",
      question: "Do gutter guards mean I never need gutter cleaning?",
      answer: [
        "Not usually. Gutter guards can cut down on the leaves that get in, but small debris, needles and dirt can still collect on top of or underneath them.",
        "Most homes with guards still need a periodic check and cleaning. How often depends on the type of guard and the trees around your home.",
      ],
      showOn: [],
    },
    {
      id: "diy",
      question: "Can I clean my gutters myself?",
      answer: [
        "Many homeowners clean gutters on single-story homes themselves. It involves ladder work, which carries a real risk of falls, so use a sturdy ladder on firm, level ground, have someone with you, and stay well away from power lines.",
        "If your home is two stories or taller, or you are not comfortable on a ladder, it is reasonable to hire help.",
      ],
      showOn: [],
    },
    {
      id: "areas",
      question: "What areas do you serve?",
      answer:
        cities.length > 0
          ? [
              `Golden Gate Gutters cleans gutters for homes in ${formatList(cities.map((c) => c.name))}.`,
              "If you are nearby but not listed, send your details with a quote request and we will let you know.",
            ]
          : [
              `Golden Gate Gutters cleans gutters for homes around the ${b.areaName}.`,
              "Enter your ZIP code on our service area page, or send your details with a quote request, and we will confirm whether we can reach you.",
            ],
      link: { href: "/service-area", label: "See our service area" },
      showOn: ["home"],
    },
    {
      id: "get-quote",
      question: "How do I get a gutter cleaning quote?",
      answer: [
        "Use our quote form. It takes three short steps and asks for your address or ZIP code, the type and rough size of your home, when you would like the work done and how to reach you.",
        `Prefer to talk? Call ${phone}.`,
      ],
      link: { href: "/quote", label: "Request a quote" },
      showOn: ["service"],
    },
    b.license || b.insurance
      ? {
          id: "credentials",
          question: b.license && b.insurance ? "Are you licensed and insured?" : b.license ? "Are you licensed?" : "Are you insured?",
          answer: [
            b.license ? `${b.license.label}: ${b.license.number}.` : "",
            b.insurance ?? "",
          ].filter(Boolean),
          showOn: ["service"],
        }
      : null,
  ];

  return items
    .filter((i): i is FaqItem => i !== null)
    // Drop links to pages that are hidden right now (e.g. draft guides in production).
    .map((i) => (i.link && !isLivePath(i.link.href) ? { ...i, link: undefined } : i));
}

export function faqsFor(page: FaqItem["showOn"][number], b: Business = business) {
  return getFaqs(b).filter((f) => f.showOn.includes(page));
}
