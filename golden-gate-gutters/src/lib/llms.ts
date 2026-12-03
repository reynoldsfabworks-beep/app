import { business } from "@/content/business";
import { pages } from "@/content/pages";
import { getFaqs } from "@/content/faq";
import { confirmedCities, formatList } from "./cities";
import { absoluteUrl, entitySentence } from "./site";
import { indexableRoutes } from "./routes";

/** Short Markdown summary for /llms.txt, generated from the same config as the site. */
export function buildLlmsTxt(): string {
  const cities = confirmedCities();
  const area = cities.length > 0 ? `${formatList(cities.map((c) => c.name))} (${business.areaName})` : business.areaName;
  const faqs = getFaqs().filter((f) => ["how-often", "cost", "best-time"].includes(f.id));

  const lines = [
    `# ${business.name}`,
    "",
    `> ${entitySentence()}`,
    "",
    pages.home.answer,
    "",
    "## Key facts",
    "",
    `- Name: ${business.name}`,
    `- Service: ${business.service}`,
    `- Service area: ${area}`,
    `- Phone: ${business.phone.display}`,
    `- Website: ${absoluteUrl("/")}`,
    ...(business.email ? [`- Email: ${business.email}`] : []),
    "",
    "## Pages",
    "",
    ...indexableRoutes()
      .filter((r) => r.path !== "/privacy")
      .map((r) => `- [${r.label}](${absoluteUrl(r.path)})`),
    "",
    "## Common questions",
    "",
    ...faqs.flatMap((f) => [`### ${f.question}`, "", f.answer.join(" "), ""]),
  ];
  return lines.join("\n");
}
