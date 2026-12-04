/**
 * Copy for the fixed pages. Titles get the brand suffix automatically
 * (" | Gutter Guys, <city> Gutter Cleaning") unless `absoluteTitle` is set.
 * Facts (city, phone, services, areas) come from config so they always match.
 *
 * Only state what the business does. Promises (arrival times, results,
 * cleanup) belong in config/business.ts `commitments`, set by the owner.
 */
import { business } from "@config/business";
import { isAlwaysOpen } from "@/lib/hours";
import { quoteVisitsOnline } from "@/lib/bookingStatus";
import { enabledServices, handyman } from "@config/services";
import { counties } from "@config/areas";
import {
  formatList,
  formatMoney,
  guardStartingPrice,
  pricesVisible,
  startingPrice,
} from "@/lib/format";

export type PageCopy = {
  path: string;
  title: string;
  absoluteTitle?: boolean;
  description: string;
  heading: string;
  /** 40-60 word direct answer at the top of the page. */
  answer: string;
};

const city = business.baseCity;
const phone = business.phone.display;
const callOrText = business.phone.texts ? "Call or text" : "Call";
const free = business.freeQuotes ? "free " : "";
/** Customers book quote visits on the calendar (or try it in a preview). */
const visits = quoteVisitsOnline();
/** Lowest gutter guard price when guards are priced on the site. */
const guardsFrom = guardStartingPrice();
/** "two-hour" from the booking rules. */
const windowWords = (() => {
  const hours = (business.booking?.arrivalWindowMinutes ?? 120) / 60;
  return `${["", "one", "two", "three", "four"][hours] ?? hours}-hour`;
})();
const coreNames = counties
  .filter((c) => c.tier === "core")
  .map((c) => c.name.replace(/ County$/, ""));
const nearbyNames = counties
  .filter((c) => c.tier === "nearby")
  .map((c) => c.name.replace(/ County$/, ""));

/**
 * Everything offered, as one short phrase: "gutter cleaning, gutter guards,
 * gutter repair, dryer vent cleaning, ... and handyman work". The smaller
 * gutter add-ons (downspouts, roof edges) are left out to keep it short.
 */
const offered = (slug: string) => enabledServices.some((s) => s.slug === slug);
const gutterWords = (
  [
    ["gutter-cleaning", "cleaning"],
    ["gutter-guard-installation", "guards"],
    ["gutter-repair", "repair"],
  ] as const
)
  .filter(([slug]) => offered(slug))
  .map(([, word]) => word);
const offerNouns = [
  // "gutter cleaning, guards and repair"
  ...(gutterWords.length > 0 ? [`gutter ${formatList(gutterWords)}`] : []),
  ...enabledServices
    .filter((s) => s.group !== "gutters")
    .map((s) => s.short ?? s.noun),
  ...(handyman.enabled ? [handyman.noun] : []),
];
const offerList = formatList(offerNouns);

/** "Bay Area", from the region in config. */
const area = business.region.replace(/^San Francisco /, "");

/**
 * "Gutter Guys, Bay Area gutter cleaning": the brand always travels with its
 * area and service. Jacob asked for the region, not the base city (Dec 2026).
 */
export const brandLine = `${business.name}, ${area} gutter cleaning`;
export const brandTitle = `${business.name}, ${area} Gutter Cleaning`;

export const pages = {
  home: {
    path: "/",
    title: `${business.name} | ${area} Gutter Cleaning, Gutter Guards & Handyman`,
    absoluteTitle: true,
    // Written short by hand to stay under 160 characters; update it if you
    // turn a service off.
    description: `Gutter cleaning and guards, dryer vents, soft washing, solar panels, driveways, yard care and handyman work across the ${area}. ${business.freeQuotes ? "Free quotes: " : "Call or text "}${phone}.`,
    heading: brandLine,
    answer: `${business.name}, based in ${city}, CA, handles gutter cleaning and other home care needs for homes across the San Francisco Bay Area and nearby counties. We offer ${offerList}. Call ${phone} or request a quote with a few photos.`,
  },
  services: {
    path: "/services",
    title: "Services: Gutters, Dryer Vents, Soft Washing and More",
    // Written short by hand to stay under 160 characters.
    description: `Gutter cleaning, guards and repair, dryer vents, soft washing, solar panels, driveways, yard care and handyman work from ${business.name} in ${city}, CA.`,
    heading: "Services",
    answer: `${business.name} offers ${offerList} for homes across the San Francisco Bay Area. Most homes need a gutter cleaning once a year, in late fall before the heavy rain. ${
      handyman.enabled
        ? "Describe any other job and we will say if we can help."
        : `Call ${phone} to book.`
    }`,
  },
  serviceAreas: {
    path: "/service-areas",
    title: "Service Areas: Bay Area Counties and Cities",
    description: `Where ${business.name} works: all ${coreNames.length} Bay Area counties plus ${nearbyNames.length} nearby counties. Find local notes for your city.`,
    heading: "Where we work",
    answer: `${business.name} works across ${coreNames.length === 9 ? "all nine" : coreNames.length} Bay Area counties: ${formatList(coreNames)}. We also serve the nearby counties of ${formatList(nearbyNames)}${business.travelRadius ? `, and cities within ${business.travelRadius}` : ""}. Pick your county or city below for local notes.`,
  },
  pricing: {
    path: "/pricing",
    title:
      guardsFrom === null
        ? "Gutter Cleaning Prices"
        : "Gutter Cleaning and Gutter Guard Prices",
    description:
      guardsFrom === null
        ? `What gutter cleaning costs with ${business.name}: priced by your home's square footage and stories, plus debris and access. Call ${phone}.`
        : `What gutter cleaning and gutter guards cost with ${business.name}: priced by your home's square footage and stories. Call ${phone}.`,
    heading:
      guardsFrom === null
        ? "Gutter cleaning prices"
        : "Gutter cleaning and gutter guard prices",
    answer: pricesVisible()
      ? `Gutter cleaning with ${business.name} starts at ${formatMoney(startingPrice())}${guardsFrom === null ? "" : `, and gutter guards start at ${formatMoney(guardsFrom)} with a cleaning first`}. The price is set by your home's size in square feet and how many stories it has, with heavy debris or hard access adding to it. ${visits ? `Book a ${free}quote visit and we will give you the exact price for your home.` : "Request a quote for your exact price."}`
      : `${business.name} prices gutter cleaning by the size of your home in square feet and how many stories it has. Heavy debris and gutters that are hard to reach can add to the price. ${
          visits
            ? `Call ${phone} or book a ${free}quote visit, and we will come out and give you a price for your home.`
            : `Call ${phone} or send a quote request with a few photos, and we will reply with a price for your home.`
        }`,
  },
  faq: {
    path: "/faq",
    title: "Gutter Cleaning FAQ",
    description: `Answers to common gutter questions: how often to clean, cost, timing, gutter guards and downspouts. From ${brandLine}.`,
    heading: "Gutter cleaning questions, answered",
    answer: `Straight answers to the questions Bay Area homeowners ask most about gutters: how often to clean them, what affects the cost, when to book, what gutter guards can and cannot do, and what happens if you wait. If your question is not here, call ${business.name} at ${phone}.`,
  },
  about: {
    path: "/about",
    title: "About Us",
    description: `About ${brandLine}${business.founder ? `, started by ${business.founder.name}` : ""}: gutter cleaning and home care needs across the San Francisco Bay Area.`,
    heading: `About ${business.name}`,
    answer: `${business.name} is a local business based in ${city}, CA, that cleans gutters and helps with other home care needs across the San Francisco Bay Area and nearby counties. ${
      business.founder
        ? `${business.founder.name} started it ${business.founder.reason}.`
        : "We come to you, look at the job, give you a price and do the work."
    } Call ${phone} to talk it through.`,
  },
  contact: {
    path: "/contact",
    title: "Contact Us",
    description: `Call ${business.name} at ${phone} for gutter cleaning and home care in the Bay Area, or send a quote request online.`,
    heading: `Contact ${business.name}`,
    answer: `Call ${business.name} at ${phone} about gutter cleaning or other home care needs anywhere in the San Francisco Bay Area and nearby counties, or send the quote form and we will get back to you. We are based in ${city}, CA, and we come to you, so there is no office to visit.`,
  },
  quote: visits
    ? {
        path: "/quote",
        title: business.freeQuotes
          ? "Book a Free Quote Visit"
          : "Book a Quote Visit",
        description: `Book a ${free}quote visit with ${business.name}: pick a day and a ${windowWords} arrival window, and we come out, look at the job and give you a price.`,
        heading: `Book a ${free}quote visit`,
        answer: `Pick a day and a ${windowWords} arrival window, and ${business.name} comes to your home, looks at the gutters or the job, and gives you a price${business.freeQuotes ? " at no charge" : ""}. Only open times are shown. You pay nothing to book, and you decide afterwards whether to go ahead. Prefer to talk? ${callOrText} ${phone}.`,
      }
    : {
        path: "/quote",
        title: business.freeQuotes ? "Request a Free Quote" : "Request a Quote",
        description: `Request a ${free}quote from ${business.name} for gutter cleaning or other home care needs. Tell us about the job, add photos, and we will reply.`,
        heading: business.freeQuotes
          ? "Request a free quote"
          : "Request a quote",
        answer: `Tell ${business.name} what you need and where, and we will get back to you with a price${business.freeQuotes ? " at no charge" : ""}. A city or ZIP code is enough for now. Up to three photos help us price the job without a visit. If you would rather talk it through, call ${phone}.`,
      },
  quoteManage: {
    path: "/quote/manage",
    title: "Your Quote Visit",
    description: `See or cancel a quote visit you booked with ${business.name}.`,
    heading: "Your quote visit",
    answer: `See or cancel your quote visit here. To move it to another time, ${callOrText.toLowerCase()} ${phone}.`,
  },
  admin: {
    path: "/admin",
    title: "Owner Page",
    description: `The ${business.name} owner's page: quote visits, time off and customer reviews.`,
    heading: "Your owner page",
    answer:
      "Every quote visit customers book, with their details. Block time off so customers cannot book it, and add real customer reviews to the home page.",
  },
  quoteSent: {
    path: "/quote/sent",
    title: "Quote Request Sent",
    description: `Your quote request reached ${brandLine}. We will reply by phone or email; call ${phone} if it is urgent.`,
    heading: "Thanks, we got your request",
    answer: `Your quote request is on its way to ${business.name}. We will reply using the phone number or email you gave us. If it is urgent, call ${phone}.`,
  },
  guides: {
    path: "/guides",
    title: "Gutter Guides for Bay Area Homeowners",
    description: `Plain answers to common gutter questions for Bay Area homes: timing, clogs, storms, gutter guards, downspouts and cost.`,
    heading: "Gutter guides",
    answer: `Plain answers to the gutter questions Bay Area homeowners ask: how often to clean, how to spot a clog, what winter storms do, whether gutter guards are worth it, what downspout flushing is and what gutter cleaning costs. Written by ${business.name}, a gutter cleaning business based in ${city}, CA.`,
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy",
    description: `How ${business.name} collects, uses and protects the information you send through this website, and the choices you have.`,
    heading: "Privacy policy",
    answer: `${business.name} collects only what you choose to send, such as your name, phone number, email, city and photos on the quote form, and uses it to reply to you and do the work you ask for. We do not sell or share your information, and analytics load only if you allow them.`,
  },
  terms: {
    path: "/terms",
    title: "Terms of Use",
    description: `The terms for using the ${business.name} website: prices, quote requests and quote visits, content you send, links and limits.`,
    heading: "Terms of use",
    answer: `These terms cover your use of the ${business.name} website. Prices shown here are guides, not offers: your price is set when we confirm it for your job. Quote requests and quote visits do not commit you or us to anything. The agreement for any work we do is made separately with you.`,
  },
  cookies: {
    path: "/cookies",
    title: "Cookie Policy",
    description: `${business.name} sets no cookies for visitors. See the two settings this site keeps in your browser and how to change your analytics choice.`,
    heading: "Cookie policy",
    answer: `The ${business.name} website does not set cookies for visitors. It keeps two small settings in your own browser: your analytics choice and your rain-ready checklist ticks. Vercel Web Analytics, which sets no cookies, loads only if you allow it, and you can change that choice at any time.`,
  },
  accessibility: {
    path: "/accessibility",
    title: "Accessibility Statement",
    description: `How ${business.name} makes this website usable for everyone, the standard we aim for, and how to tell us about a problem.`,
    heading: "Accessibility statement",
    answer: `${business.name} wants everyone to be able to use this website, including people who rely on screen readers, keyboards or zoom. We aim to meet the WCAG 2.2 level AA guidelines and check pages with automated and keyboard tests. If anything is hard to use, call ${phone} and tell us.`,
  },
} satisfies Record<string, PageCopy>;

/** Home page section headings and short copy. */
export const homeCopy = {
  /** The rest of the home page H1, after the brand name. */
  heroLine: `${area} gutter cleaning`,
  costAreaHeading: "Prices and where we work",
  valueProp:
    "Clear gutters before the rain, and a hand with other home care needs.",
  servicesHeading: `What can ${business.name} do for your home?`,
  howHeading: "How does it work?",
  whyHeading: `Why choose ${business.name}?`,
  costHeading: "How much will my gutter cleaning cost?",
  costBody: `It depends on your home's size in square feet, how many stories it has, how much debris is in the gutters and how easy they are to reach.${
    pricesVisible()
      ? ` Gutter cleaning starts at ${formatMoney(startingPrice())}.`
      : ""
  } ${
    visits
      ? `Book a ${free}quote visit and we will look at your home and give you an exact price.`
      : "Request a quote and we will reply with a price for your home."
  }`,
  areasHeading: `Where does ${business.name} work?`,
  faqHeading: "Questions homeowners ask",
  ctaHeading: "Ready for the rain?",
  ctaBody:
    "Book a gutter cleaning before the next storm. Calling is the quickest way to get on the schedule.",
};

/** "Why choose us" checklist on the home page, built only from real facts in config. */
export function whyChooseUs(): { title: string; body: string }[] {
  const items: { title: string; body: string }[] = [];
  if (business.ownerOperated)
    items.push({
      title: "The owner does the job",
      body: `${business.name} is a one-person business. The person you talk to on the phone is the person who shows up and does the work.`,
    });
  if (isAlwaysOpen(business.hours))
    items.push({
      title: "Open 24 hours",
      body: `${business.phone.texts ? "Call or text" : "Call"} any time, day or night, 7 days a week.`,
    });
  if (business.insurance)
    items.push({
      title: business.insurance.short,
      body: business.insurance.detail,
    });
  return [...items, ...(business.commitments ?? [])];
}

/** Short list of warning signs on the home page. The full guide has more. */
export const gutterSigns = {
  heading: "Do your gutters need cleaning?",
  intro: "Watch for these signs from the ground, during or after a rain.",
  items: [
    "Water spills over the edge of the gutter when it rains",
    "Plants, grass or moss grow in the gutter",
    "A gutter sags or pulls away from the roof",
    "A downspout stays dry during a storm",
    "Stains or peeling paint on the siding below the gutter",
    "Puddles or washed-out soil along the foundation",
  ],
  guideSlug: "signs-your-gutters-are-clogged",
};

export const howItWorks = visits
  ? [
      {
        title: `Book a ${free}quote visit`,
        body: `Pick a day and a ${windowWords} arrival window online, or ${callOrText.toLowerCase()} us. Only open times are shown.`,
      },
      {
        title: "Get a price",
        body: "We come out, look at the job and give you a price. You decide whether to book the work.",
      },
      {
        title: "We do the work",
        body: "We do the job, haul away the debris and send you photos when it is done.",
      },
    ]
  : [
      {
        title: business.phone.texts
          ? "Call, text or send a request"
          : "Call or send a request",
        body: "Tell us your city, the job and the size of your home. Photos help us price it.",
      },
      {
        title: "Get a price",
        body: "You get a price and an arrival window before any work starts. You decide whether to book.",
      },
      {
        title: "We do the work",
        body: "We do the job, haul away the debris and send you photos when it is done.",
      },
    ];
