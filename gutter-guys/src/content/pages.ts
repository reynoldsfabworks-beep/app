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
import { membership, tripFees } from "@config/offers";
import { workPromise } from "@/lib/workPromise";
import { startingPriceFor } from "@/lib/startingPrice";
import { zoneMiles } from "@/lib/zipZones";
import {
  formatList,
  formatMoney,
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
/** Window cleaning's starting price, when the service is on and prices show. */
const windowsFrom = enabledServices.some((s) => s.slug === "window-cleaning")
  ? startingPriceFor("window-cleaning")
  : null;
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
  // Services that share a short name ("repairs") are named once.
  ...new Set(
    enabledServices
      .filter((s) => s.group !== "gutters" && !s.forBusinesses)
      .map((s) => s.short ?? s.noun),
  ),
  ...(handyman.enabled ? [handyman.noun] : []),
];
const offerList = formatList(offerNouns);

/** "Bay Area", from the region in config. */
const area = business.region.replace(/^San Francisco /, "");

/** Each membership price by home size, from config/offers.ts, in words. */
const membershipPriceWords = () =>
  [...(membership?.sizes ?? [])]
    .sort((a, b) => a.maxSqft - b.maxSqft)
    .map((s, i) =>
      i === 0
        ? `$${s.monthly} a month for homes up to ${s.maxSqft.toLocaleString("en-US")} square feet`
        : `$${s.monthly} up to ${s.maxSqft.toLocaleString("en-US")}`,
    )
    .join(" and ");

/**
 * "Gutter Guys, Bay Area gutter cleaning": the brand always travels with its
 * area and service. Jacob asked for the region, not the base city (Dec 2026).
 */
export const brandLine = `${business.name}, ${area} gutter cleaning`;

/** The same line for a service page: "Gutter Guys, Bay Area window cleaning". */
export const serviceBrandLine = (noun: string) =>
  `${business.name}, ${area} ${noun}`;

export const pages = {
  home: {
    path: "/",
    title: `${business.name} | ${area} Gutter & Window Cleaning, Home Care`,
    absoluteTitle: true,
    // Written short by hand to stay under 160 characters; update it if you
    // turn a service off.
    description: quoteVisitsOnline()
      ? `Gutter cleaning from ${formatMoney(startingPrice())}, plus windows, dryer vents, soft washing, solar panels, driveways, yard care and holiday lights across the ${area}. Book online.`
      : `Gutter and window cleaning, dryer vents, soft washing, solar panels, driveways, yard care and holiday lights across the ${area}. ${business.freeQuotes ? "Free quotes: " : "Call or text "}${phone}.`,
    heading: brandLine,
    answer: `${business.name}, based in ${city}, CA, serves homes across the San Francisco Bay Area. We offer ${offerList}. ${quoteVisitsOnline() ? `See your price and book online, or call or text ${phone}.` : `Call ${phone} or request a quote with a few photos.`}`,
  },
  services: {
    path: "/services",
    title: "Services: Gutters, Windows, Dryer Vents, Soft Washing and More",
    // Written short by hand to stay under 160 characters.
    description: `Gutters, windows, dryer vents, soft washing, solar panels, driveways, yard care, holiday lights, repairs and junk removal from ${business.name} in ${city}, CA.`,
    heading: "Services",
    answer: `${business.name} offers ${offerList} across the San Francisco Bay Area. ${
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
    title: "Prices for Gutter Cleaning, Windows and Home Care",
    description: `Starting prices from ${business.name} for gutter and window cleaning, dryer vents, soft washing, solar panels, driveways, yard care and trash cans.`,
    heading: "Prices",
    answer: pricesVisible()
      ? `Gutter cleaning with ${business.name} starts at ${formatMoney(startingPrice())}, set by your home's size and stories${windowsFrom ? `, and window cleaning at ${formatMoney(windowsFrom)}` : ""}. Every service below has a starting price${visits ? ", and online booking shows your exact price before you book" : ""}. Homes more than ${zoneMiles[0]} miles from ${city} pay a trip fee from ${formatMoney(tripFees[2])}. Plans, packages and neighbor bookings cost less.`
      : `${business.name} prices gutter cleaning by the size of your home in square feet and how many stories it has. Heavy debris and gutters that are hard to reach can add to the price. ${
          visits
            ? `Call ${phone} or book a ${free}quote visit, and we will come out and give you a price for your home.`
            : `Call ${phone} or send a quote request with a few photos, and we will reply with a price for your home.`
        }`,
  },
  faq: {
    path: "/faq",
    title: "Gutter and Window Cleaning FAQ",
    description: `Answers to common gutter, window and home care questions: how often to clean, cost, timing and gutter guards. From ${brandLine}.`,
    heading: "Gutter, window and home care questions, answered",
    answer: `Straight answers to the questions Bay Area homeowners ask most about gutters, windows, dryer vents and outdoor cleaning: how often to clean them, what affects the cost, when to book, what gutter guards can and cannot do, and what happens if you wait. If your question is not here, call ${business.name} at ${phone}.`,
  },
  about: {
    path: "/about",
    title: "About Us",
    description: `About ${brandLine}${business.founder ? `, started by ${business.founder.name}` : ""}: gutter and window cleaning and home care across the San Francisco Bay Area.`,
    heading: `About ${business.name}`,
    answer: `${business.name} is a local business based in ${city}, CA, that cleans gutters and windows and helps with other home care needs across the San Francisco Bay Area and nearby counties. ${
      business.founder
        ? `${business.founder.name} started it ${business.founder.reason}.`
        : "We come to you, look at the job, give you a price and do the work."
    } Call ${phone} to talk it through.`,
  },
  contact: {
    path: "/contact",
    title: "Contact Us",
    description: `Call ${business.name} at ${phone} for gutter cleaning, window cleaning and home care in the Bay Area, or send a quote request online.`,
    heading: `Contact ${business.name}`,
    answer: `Call ${business.name} at ${phone} about gutter cleaning, window cleaning or other home care needs anywhere in the San Francisco Bay Area and nearby counties, or send the quote form and we will get back to you. We are based in ${city}, CA, and we come to you, so there is no office to visit.`,
  },
  book: {
    path: "/book",
    title: "Book Online at a Set Price",
    description: `See your price and book online with ${business.name}: gutter and window cleaning, dryer vents, soft washing, solar panels, driveways and yard care.`,
    heading: "See your price and book",
    answer: `Pick the job, enter a few details such as your home's size, and see your price right away. Then choose a day and a ${windowWords} arrival window. Nothing is due when you book. If the job matches what you entered, that is the price; if not, we tell you before we start and you can say no.`,
  },
  quote: {
    path: "/quote",
    title: business.freeQuotes
      ? "Send Photos for a Free Quote"
      : "Send Photos for a Quote",
    description: `Send ${business.name} a few photos and a short note about the job, here or by text, and we reply with a price${business.freeQuotes ? " at no charge" : ""}.`,
    heading: "Send photos for a price",
    answer: `Tell ${business.name} what you need and where, add up to three photos, and we reply with a price${business.freeQuotes ? " at no charge" : ""}. ${business.phone.texts ? `You can also text photos to ${phone}.` : `You can also call ${phone}.`} ${
      visits
        ? "For jobs with a set price, such as gutter cleaning, you can see the price and book online right away."
        : "A city or ZIP code is enough for now, and photos help us price the job without a visit."
    }`,
  },
  quoteVisit: {
    path: "/quote/visit",
    title: business.freeQuotes
      ? "Book a Free Quote Visit"
      : "Book a Quote Visit",
    description: `Book a ${free}quote visit with ${business.name} for homes near ${city}: pick a day and a ${windowWords} window, and we look at the job and price it.`,
    heading: `Book a ${free}quote visit`,
    answer: `Pick a day and a ${windowWords} arrival window, and ${business.name} comes to your home, looks at the job and gives you a price${business.freeQuotes ? " at no charge" : ""}. Quote visits are for homes within about ${zoneMiles[0]} miles of ${city}. If you say yes and there is time, we can do the work on the same visit.`,
  },
  quoteManage: {
    path: "/quote/manage",
    title: "Your Booking",
    description: `See or cancel a booking with ${business.name}, or stop a repeat plan.`,
    heading: "Your booking",
    answer: `See or cancel your booking here, or stop a repeat plan. To move it to another time, ${callOrText.toLowerCase()} ${phone}.`,
  },
  admin: {
    path: "/admin",
    title: "Owner Page",
    description: `The ${business.name} owner's page: bookings, repeat plans, time off and customer reviews.`,
    heading: "Your owner page",
    answer:
      "Every job and quote visit customers book, with their details, plus repeat plans. Block time off so customers cannot book it, ask recent customers for a review, and add real reviews to the home page.",
  },
  quoteSent: {
    path: "/quote/sent",
    title: "Quote Request Sent",
    description: `Your quote request reached ${brandLine}. We will reply by phone or email; call ${phone} if it is urgent.`,
    heading: "Thanks, we got your request",
    answer: `Your quote request is on its way to ${business.name}. We will reply using the phone number or email you gave us. If it is urgent, call ${phone}.`,
  },
  review: {
    path: "/review",
    title: "Leave a Review",
    description: `Leave ${business.name} a review. Our Google review link opens soon; until then, tell us how the job went by phone, text or email.`,
    heading: "Leave us a review",
    answer: `Thank you for wanting to review ${business.name}. Our Google review page is not open yet; it opens soon. Until then, ${callOrText.toLowerCase()} ${phone}${business.email ? ` or email ${business.email}` : ""} and tell us how the job went, good or bad. It helps us improve.`,
  },
  guides: {
    path: "/guides",
    title: "Gutter and Home Care Guides for Bay Area Homeowners",
    description: `Plain answers for Bay Area homes: gutter timing, clogs, storms, guards, downspouts and cost, plus windows, dryer vents, soft washing and solar panels.`,
    heading: "Guides",
    answer: `Plain answers to the questions Bay Area homeowners ask: how often to clean gutters, how to spot a clog, whether gutter guards are worth it and what cleaning costs, plus how often to clean windows, dryer vents and solar panels and when to soft wash. Written by ${business.name}, based in ${city}, CA.`,
  },
  plans: {
    path: "/plans",
    title: "Repeat Plans for Gutters, Windows, Lawns and Trash Cans",
    description:
      "Put gutters, windows, lawn mowing and trash cans on a schedule. The same weekday each visit, most plans cost less, and you can stop any time.",
    heading: "Repeat plans for your home",
    answer: `${business.name} repeat plans put the jobs that keep coming back on a schedule: gutters, windows, lawn mowing, yard work and trash cans. Each visit comes on the same weekday and arrival window, most plans cost less per visit, you pay one visit at a time, and you can stop any time with no fee.`,
  },
  giftCertificates: {
    path: "/gift-certificates",
    title: "Gift Certificates for Gutter, Window and Home Care",
    description: `Give a Bay Area home a clean: ${business.name} gift certificates for gutters, windows, holiday lights and more. Any amount, no expiration and no fees.`,
    heading: "Gift certificates",
    answer: `A ${business.name} gift certificate pays for any job we do: gutters, windows, holiday lights, dryer vents, washing and more. ${callOrText} ${phone} with the amount and who it is for, pay any way you like, and we text you a link to print or forward. It never expires and has no fees.`,
  },
  membership: {
    path: "/membership",
    title: "Home Care Membership: Gutters, Windows, Vents and Cans",
    description:
      "One monthly payment covers gutter cleaning, window cleaning, a dryer vent cleaning and trash can cleaning all year. No card on file; stop any time.",
    heading: "Home care membership",
    answer: `A ${business.name} home care membership is one monthly payment for gutters and windows twice a year, a yearly dryer vent cleaning and trash cans every 4 weeks. It is ${membershipPriceWords()}, with no card on file. You can stop any time.`,
  },
  giftView: {
    path: "/gift-certificates/view",
    title: "Your Gift Certificate",
    description: `A ${business.name} gift certificate: how much is left, who it is for, and how to use it.`,
    heading: "Your gift certificate",
    answer: `Print this page or forward its link. To use it, book online and enter the code, or tell us the code when we come.`,
  },
  realEstate: {
    path: "/real-estate",
    title: "Gutter and Window Cleaning for Listings, Move-Ins and Flips",
    description:
      "Gutters, windows, siding and driveways cleaned for listing photos, move-ins, move-outs and flips. Nobody needs to be home. For Bay Area agents and owners.",
    heading: "Get a home ready to list, flip or move into",
    answer: `${business.name} gets a home ready for listing photos, inspections, move-ins, move-outs and flips: gutters, windows, siding, driveways, dryer vents and trash cans. Nobody needs to be home, so leave a lockbox or gate code in the booking notes. ${visits ? "Book online to see your price first" : `Call ${phone} for a price`}, and we send photos when we finish.`,
  },
  propertyManagers: {
    path: "/property-managers",
    title: "Home Care for Rentals, Landlords and Property Managers",
    description:
      "Gutter cleaning, dryer vents, windows and trash cans for Bay Area rentals. Tenants need not be home, and photos come after every job. Repeat plans too.",
    heading: "Home care for landlords and property managers",
    answer: `${business.name} looks after rental homes for landlords and property managers across the Bay Area: gutters before the rains, dryer vents, windows at turnover, trash cans and yard care. Tenants do not need to be home. We send photos when we finish, so you can see the work without driving over.`,
  },
  communities: {
    path: "/hoa-and-apartment-services",
    title: "Gutter and Window Contracts for HOAs and Apartments",
    description:
      "Yearly service for Bay Area HOAs and apartment complexes: gutters on every building, common-area windows, walkways, trash enclosures and dryer vents.",
    heading: "Service contracts for HOAs and apartment complexes",
    answer: `${business.name} works on a yearly schedule for HOAs, apartment complexes and owners of several properties across the Bay Area: gutters on every building, common-area windows, walkways and stairs, trash enclosures and dryer vents. We look at the property, in person or from photos, then send a price per visit and a schedule for you to approve.`,
  },
  storefronts: {
    path: "/storefront-window-cleaning",
    title: "Storefront Window Cleaning for Shops and Offices",
    description:
      "Storefront window cleaning for Bay Area shops, cafes, salons and offices: glass and doors, inside and out. Send photos or call for a price per visit.",
    heading: "Storefront window cleaning",
    answer: `${business.name} cleans storefront glass for shops, cafes, salons and small offices across the Bay Area: windows and glass doors, inside and out, with frames and sills wiped. Every storefront is different, so send a few photos or call ${phone} for a price, and tell us how often you want the glass done.`,
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy",
    description: `How ${business.name} collects, uses and protects the information you send through this website, and the choices you have.`,
    heading: "Privacy policy",
    answer: `${business.name} collects only what you choose to send, such as your name, phone number, email, city and photos on the quote form, and uses it to reply to you and do the work you ask for. We do not sell or share your information, and you can turn off our cookie-free analytics at any time.`,
  },
  terms: {
    path: "/terms",
    title: "Terms of Use",
    description: `The terms for using the ${business.name} website: online booking, set prices, repeat plans, quote requests, content you send, links and limits.`,
    heading: "Terms of use",
    answer: `These terms cover your use of the ${business.name} website. A price you book online holds when the job matches what you entered; if it does not, we tell you the new price before we start and you can cancel at no charge. Quote requests do not commit you to anything. Other prices here are guides.`,
  },
  cookies: {
    path: "/cookies",
    title: "Cookie Policy",
    description: `${business.name} sets no cookies for visitors. See the two settings this site keeps in your browser and how to change your analytics choice.`,
    heading: "Cookie policy",
    answer: `The ${business.name} website does not set cookies for visitors. It keeps two small settings in your own browser: your analytics choice and your rain-ready checklist ticks. Vercel Web Analytics, which sets no cookies, counts visits unless you turn it off, and a Global Privacy Control signal turns it off too.`,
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
  costBody: visits
    ? `It depends on your home's size in square feet and how many stories it has.${
        pricesVisible()
          ? ` Gutter cleaning starts at ${formatMoney(startingPrice())}.`
          : ""
      } See your exact price online and book in about a minute, with no quote visit needed.`
    : `It depends on your home's size in square feet, how many stories it has, how much debris is in the gutters and how easy they are to reach.${
        pricesVisible()
          ? ` Gutter cleaning starts at ${formatMoney(startingPrice())}.`
          : ""
      } Request a quote and we will reply with a price for your home.`,
  areasHeading: `Where does ${business.name} work?`,
  faqHeading: "Questions homeowners ask",
  ctaHeading: "Ready for the rain?",
  ctaBody: visits
    ? "See your price and book online in about a minute, or text us photos for a price."
    : "Book a gutter cleaning before the next storm. Calling is the quickest way to get on the schedule.",
};

/** "Why choose us" checklist on the home page, built only from real facts in config. */
export function whyChooseUs(): { title: string; body: string }[] {
  const items: { title: string; body: string }[] = [];
  if (business.ownerOperated)
    items.push({
      title: "The owner does the job",
      body: `${business.name} is a one-person business. The person you talk to on the phone is the person who shows up and does the work.`,
    });
  const promise = workPromise();
  if (promise) items.push({ title: promise.short, body: promise.detail });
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
  // The promise is listed once, early, even when it is also a commitment.
  return [
    ...items,
    ...(business.commitments ?? []).filter((c) => c.title !== promise?.short),
  ];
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
        title: "See your price",
        body: `Pick the job and enter your home's size or a few details, and the price shows right away. Or ${business.phone.texts ? "text us photos" : "send us photos"}.`,
      },
      {
        title: "Pick a time",
        body: `Choose a day and a ${windowWords} arrival window. Only open times are shown, and nothing is due when you book.`,
      },
      {
        title: "We do the work",
        body: "We do the job at the price you booked, haul away the debris and send you photos when it is done.",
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
