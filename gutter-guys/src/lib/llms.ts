import { business } from "@config/business";
import { counties } from "@config/areas";
import { enabledServices, handyman } from "@config/services";
import { getFaqsById } from "@/content/faq";
import { brandLine, pages } from "@/content/pages";
import { serviceContent } from "@/content/services";
import { allCities, cityPath, countyPath } from "./areas";
import { formatHours } from "./hours";
import { formatList, formatMoney } from "./format";
import { absoluteUrl } from "./site";
import { indexableRoutes } from "./routes";

/** Short Markdown summary for /llms.txt, built from the same config as the site. */
export function buildLlmsTxt(): string {
  const facts = [
    `- Name: ${business.name} (${brandLine})`,
    ...(business.legalName ? [`- Legal name: ${business.legalName}`] : []),
    ...(business.founder ? [`- Founder: ${business.founder.name}`] : []),
    ...(business.foundedYear ? [`- Founded: ${business.foundedYear}`] : []),
    `- Based in: ${business.baseCity}, ${business.state} (service-area business; no storefront)${business.travelsFurther ? "; travels beyond the listed counties when the job needs it" : ""}`,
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
    ...(business.pricing.published
      ? [
          `- Gutter cleaning starts at ${formatMoney(business.pricing.minimumJob)}`,
        ]
      : []),
    `- Website: ${absoluteUrl("/")}`,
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
          ...handyman.groups.map(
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
    ...getFaqsById(["how-often", "cost", "areas", "best-time"]).flatMap((f) => [
      `### ${f.question}`,
      "",
      f.answer.join(" "),
      "",
    ]),
  ];
  return lines.join("\n");
}
