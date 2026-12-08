import { business } from "@config/business";
import { counties } from "@config/areas";
import { enabledServices, handyman } from "@config/services";
import { getFaqsById } from "@/content/faq";
import { brandLine, pages } from "@/content/pages";
import { serviceContent } from "@/content/services";
import { allCities, cityPath, countyPath } from "./areas";
import { formatHours } from "./hours";
import { neighborDiscount, offers, referral, tripFees } from "@config/offers";
import { dollars, fromPrice, priceLines } from "./jobPrice";
import { zoneMiles } from "./zipZones";
import { quoteVisitsOnline } from "./bookingStatus";
import {
  formatList,
  formatMoney,
  guardStartingPrice,
  rateLine,
} from "./format";
import { absoluteUrl } from "./site";
import { indexableRoutes } from "./routes";

/** Short Markdown summary for /llms.txt, built from the same config as the site. */
export function buildLlmsTxt(): string {
  const facts = [
    `- Name: ${business.name} (${brandLine})`,
    ...(business.legalName ? [`- Legal name: ${business.legalName}`] : []),
    ...(business.founder ? [`- Founder: ${business.founder.name}`] : []),
    ...(business.foundedYear ? [`- Founded: ${business.foundedYear}`] : []),
    `- Based in: ${business.baseCity}, ${business.state} (service-area business; no storefront)${business.travelRadius ? `; works in cities within ${business.travelRadius}` : ""}`,
    `- Phone: ${business.phone.display}${business.phone.texts ? " (call or text)" : ""}`,
    ...(business.email ? [`- Email: ${business.email}`] : []),
    ...(business.hours?.length
      ? [`- Hours: ${formatHours(business.hours)}`]
      : []),
    `- Services: ${formatList([...enabledServices.map((s) => s.name), ...(handyman.enabled ? [handyman.name] : [])])}`,
    ...(business.license
      ? [`- License: ${business.license.label} #${business.license.number}`]
      : []),
    ...(business.insurance ? [`- Insurance: ${business.insurance.short}`] : []),
    ...(business.paymentMethods.length
      ? [`- Payment: ${business.paymentMethods.join(", ")}`]
      : []),
    ...(business.pricing.published
      ? [
          `- Gutter cleaning starts at ${formatMoney(business.pricing.minimumJob)}`,
        ]
      : []),
    `- Website: ${absoluteUrl("/")}`,
  ];

  // Prices, in the same words and numbers as the prices page.
  const p = business.pricing;
  const guardsFrom = guardStartingPrice();
  const prices = p.published
    ? [
        "## Prices",
        "",
        `- Gutter cleaning: ${rateLine(p.perSqFt)}. Minimum job ${formatMoney(p.minimumJob)}.${quoteVisitsOnline() ? " Book online for your exact price." : " Heavy debris or hard-to-reach gutters can add to that."}`,
        ...Object.values(p.addOns).map(
          (a) => `- ${a.label}: ${formatMoney(a.price)} per ${a.unit}`,
        ),
        ...(p.guards && guardsFrom !== null
          ? [
              `- Gutter guards: from ${formatMoney(guardsFrom)}, ${rateLine(p.guards.perSqFt)}. Minimum job ${formatMoney(p.guards.minimumJob)}. ${p.guards.note}`,
            ]
          : []),
        ...offers
          .filter((o) => o.id !== "gutter-cleaning" && !o.quiet)
          .filter(
            (o) =>
              !o.service || enabledServices.some((s) => s.slug === o.service),
          )
          .map((o) => {
            const l = priceLines(o);
            return `- ${o.name}: from ${dollars(fromPrice(o))}. ${[...l.basis, ...l.extras, ...l.plans].join("; ")}.`;
          }),
        ...p.quotedOnSite
          .map((slug) => enabledServices.find((s) => s.slug === slug))
          .filter((s) => s !== undefined)
          .map((s) => `- ${s.name}: priced on site, before any work starts`),
        `- Trip fee: none within ${zoneMiles[0]} miles of ${business.baseCity}; ${([2, 3, 4] as const).map((z) => `${dollars(tripFees[z])} up to ${zoneMiles[z - 1]} miles`).join(", ")}, once per visit`,
        ...(neighborDiscount > 0
          ? [
              `- Neighbor deal: ${dollars(neighborDiscount)} off each home when neighbors in the same ZIP code book the same day`,
            ]
          : []),
        ...(referral
          ? [
              `- Friend referral: ${referral.friendPercent}% off a friend's first job booked with a customer's link, and ${referral.referrerPercent}% off the customer's next job`,
            ]
          : []),
        `- Full price list: ${absoluteUrl("/pricing")}`,
        "",
      ]
    : [];

  const hire = [
    "## How to hire us",
    "",
    `- ${business.phone.texts ? "Call or text" : "Call"} ${business.phone.display}`,
    ...(quoteVisitsOnline()
      ? [
          `- See your price and book online: ${absoluteUrl("/book")}`,
          `- Send photos for a price: ${absoluteUrl("/quote")}`,
        ]
      : [`- Request a quote online: ${absoluteUrl("/quote")}`]),
    ...(business.email ? [`- Email ${business.email}`] : []),
    "",
  ];

  const areaLines = counties.map((c) => {
    const cities = allCities().filter((city) => city.county.slug === c.slug);
    const cityLinks = cities.map(
      (city) => `[${city.name}](${absoluteUrl(cityPath(city))})`,
    );
    return `- [${c.name}](${absoluteUrl(countyPath(c))})${cityLinks.length ? `: ${cityLinks.join(", ")}` : ""}`;
  });

  const lines = [
    `# ${business.name}`,
    "",
    `> ${pages.home.answer}`,
    "",
    "## Key facts",
    "",
    ...facts,
    "",
    ...(business.aboutStory?.length
      ? ["## About", "", ...business.aboutStory.flatMap((p) => [p, ""])]
      : []),
    ...prices,
    ...hire,
    "## Services",
    "",
    ...enabledServices
      .filter((s) => serviceContent[s.slug])
      .map(
        (s) =>
          `- [${s.name}](${absoluteUrl(`/services/${s.slug}`)}): ${serviceContent[s.slug].answer}`,
      ),
    ...(handyman.enabled
      ? [
          `- [${handyman.name}](${absoluteUrl(`/services#${handyman.slug}`)}): ${handyman.summary}`,
          ...handyman.groups
            .map((g) => ({ ...g, tasks: g.tasks.filter((t) => !t.quiet) }))
            .filter((g) => g.tasks.length > 0)
            .map(
              (g) => `  - ${g.name}: ${g.tasks.map((t) => t.name).join(", ")}`,
            ),
        ]
      : []),
    "",
    "## Service area",
    "",
    ...areaLines,
    "",
    "## Pages",
    "",
    ...indexableRoutes()
      .filter(
        (r) =>
          !r.path.startsWith("/service-areas/") &&
          !r.path.startsWith("/services/"),
      )
      .map((r) => `- [${r.label}](${absoluteUrl(r.path)})`),
    "",
    "## Common questions",
    "",
    ...getFaqsById([
      "how-often",
      "cost",
      "guard-cost",
      "gutter-guards",
      "quote-visit",
      "areas",
      "best-time",
      "window-how-often",
    ]).flatMap((f) => [`### ${f.question}`, "", f.answer.join(" "), ""]),
  ];
  return lines.join("\n");
}
