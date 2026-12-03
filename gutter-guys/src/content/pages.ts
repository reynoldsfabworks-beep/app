/**
 * Copy for the fixed pages. Titles get the brand suffix automatically
 * (" | Gutter Guys, <city> Gutter Cleaning") unless `absoluteTitle` is set.
 * Facts (city, phone, services, areas) come from config so they always match.
 */
import { business } from "@config/business";
import { enabledServices } from "@config/services";
import { counties } from "@config/areas";
import { capitalize, formatList, formatMoney, pricesVisible, startingPrice } from "@/lib/format";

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
const coreNames = counties.filter((c) => c.tier === "core").map((c) => c.name.replace(/ County$/, ""));
const nearbyNames = counties.filter((c) => c.tier === "nearby").map((c) => c.name.replace(/ County$/, ""));

/** "Gutter Guys, Newark gutter cleaning": the brand always travels with its place and service. */
export const brandLine = `${business.name}, ${city} gutter cleaning`;
export const brandTitle = `${business.name}, ${city} Gutter Cleaning`;

export const pages = {
  home: {
    path: "/",
    title: `${brandTitle} | Serving the SF Bay Area`,
    absoluteTitle: true,
    description: `${brandLine} for homes across the San Francisco Bay Area. Gutters cleared before the storms. Call ${phone} or get a quote.`,
    heading: brandLine,
    answer: `${business.name} is a gutter cleaning and gutter care company based in ${city}, CA, serving homes across the San Francisco Bay Area and nearby counties. We clear gutters before the winter storms, show up when we say we will, and leave your place clean. Call ${phone} or request a quote.`,
  },
  services: {
    path: "/services",
    title: "Gutter Services in the Bay Area",
    description: `${capitalize(formatList(enabledServices.map((s) => s.name.toLowerCase())))}, from ${brandLine}.`,
    heading: "Gutter services",
    answer: `${business.name} offers ${formatList(enabledServices.map((s) => s.noun))} for homes across the San Francisco Bay Area. Gutter cleaning is the core service: most homes need it once a year in late fall, before the storms. ${
      enabledServices.length > 1 ? "The other services handle the problems a cleaning turns up." : `Call ${phone} to book.`
    }`,
  },
  serviceAreas: {
    path: "/service-areas",
    title: "Service Areas: Bay Area Counties and Cities",
    description: `Where ${business.name} cleans gutters: all ${coreNames.length} Bay Area counties plus ${nearbyNames.length} nearby counties. Find local notes for your city.`,
    heading: "Where we work",
    answer: `${business.name} cleans gutters across ${coreNames.length === 9 ? "all nine" : coreNames.length} Bay Area counties: ${formatList(coreNames)}. We also serve nearby ${formatList(nearbyNames)} counties. Pick your county or city below for local storm, tree and home details.`,
  },
  pricing: {
    path: "/pricing",
    title: "Gutter Cleaning Prices",
    description: `What gutter cleaning costs with ${business.name} and what changes the price: stories, gutter length, debris and access. Call ${phone}.`,
    heading: "Gutter cleaning prices",
    answer: pricesVisible()
      ? `Gutter cleaning with ${business.name} starts at ${formatMoney(startingPrice())}. The final price depends on how many stories your home has, how many feet of gutter it has, how much debris is in them and how easy they are to reach. Use the estimator below for a range, then request a quote for an exact price.`
      : `${business.name} prices each job by the home: how many stories it has, how many feet of gutter, how much debris is up there and how easy the gutters are to reach. Call ${phone} or request a quote with a few photos, and you get a clear price before any work starts.`,
  },
  faq: {
    path: "/faq",
    title: "Gutter Cleaning FAQ",
    description: `Answers to common gutter questions: how often to clean, cost, timing, gutter guards and downspouts. From ${brandLine}.`,
    heading: "Gutter cleaning questions, answered",
    answer: `These are straight answers to common questions about gutter cleaning and gutter care in the Bay Area: how often to clean, what affects the cost, when to book, what gutter guards can and cannot do, and what happens if you wait. If your question is not here, call ${business.name} at ${phone}.`,
  },
  about: {
    path: "/about",
    title: "About Us",
    description: `About ${brandLine}: a local gutter cleaning and gutter care crew serving the San Francisco Bay Area.`,
    heading: `About ${business.name}`,
    answer: `${business.name} is a local gutter cleaning and gutter care company based in ${city}, CA, serving the San Francisco Bay Area and nearby counties. We are friendly, hardworking neighbors who show up on time, do the job right and leave your place clean. Call ${phone} to talk with us.`,
  },
  contact: {
    path: "/contact",
    title: "Contact Us",
    description: `Call ${business.name} at ${phone} for gutter cleaning in the Bay Area, or send a quote request online.`,
    heading: `Contact ${business.name}`,
    answer: `Call ${business.name} at ${phone} for gutter cleaning anywhere in the San Francisco Bay Area and nearby counties, or send the quote form and we will get back to you. We are based in ${city}, CA, and we come to you, so there is no office to visit.`,
  },
  quote: {
    path: "/quote",
    title: "Request a Quote",
    description: `Request a gutter cleaning quote from ${business.name}. Tell us about your home, add photos, and we will get back to you.`,
    heading: "Request a quote",
    answer: `Tell ${business.name} about your home and what you need, and we will get back to you with a price. Add up to three photos of your gutters to help us quote accurately. If you would rather talk it through, call ${phone} and we can sort it out on the phone.`,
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
    answer: `Plain answers to the gutter questions Bay Area homeowners ask: how often to clean, how to spot clogs, what winter storms do, whether gutter guards are worth it, what downspout flushing is and what gutter cleaning costs. Written by ${business.name}, a gutter cleaning company based in ${city}, CA.`,
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy",
    description: `How ${business.name} handles the information you send through this website.`,
    heading: "Privacy policy",
    answer: `${business.name} collects only what you choose to send, such as your name, phone number, email, address and photos on the quote form, and uses it only to reply to you and do the work you ask for. We do not sell your information. Site analytics are cookie-free and do not identify you.`,
  },
} satisfies Record<string, PageCopy>;

/** Home page section headings and short copy. */
export const homeCopy = {
  valueProp: "Gutters cleared before the storms, by neighbors who show up on time and leave your place clean.",
  servicesHeading: `What can ${business.name} do for your gutters?`,
  howHeading: "How does it work?",
  estimatorHeading: "How much will my gutter cleaning cost?",
  areasHeading: `Where does ${business.name} work?`,
  faqHeading: "Questions homeowners ask",
  ctaHeading: "Ready for the rain?",
  ctaBody: "Book a cleaning before the next storm. A quick call is the fastest way to get on the schedule.",
};

export const howItWorks = [
  {
    title: "Call or send a request",
    body: "Tell us your city, how many stories your home has and what you need. Photos help.",
  },
  {
    title: "Get a clear price",
    body: "We confirm the price with you before any work starts. No surprises on the day.",
  },
  {
    title: "We clean up",
    body: "We clear the gutters, check the downspouts and leave the yard tidy.",
  },
];
