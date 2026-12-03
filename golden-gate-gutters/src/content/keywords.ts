/**
 * Keyword set. Used naturally in headings, intros, FAQs, alt text and meta
 * descriptions. Each page targets ONE primary topic. Never stuff keywords,
 * hide text, or repeat city lists.
 */
import { confirmedCities, servedRegions } from "@/lib/cities";
import { confirmedServices } from "./services";

export const coreKeywords = [
  "gutter cleaning Bay Area",
  "gutter cleaning near me",
  "local gutter cleaner",
  "residential gutter cleaning",
  "clogged gutters",
  "overflowing gutters",
  "gutter debris and leaf removal",
  "gutter cleaning before the rainy season",
  "gutter maintenance",
  "rain gutter cleaning",
  "roof gutter cleaning",
] as const;

/** Keywords that only apply once the owner confirms them. */
export function conditionalKeywords(): string[] {
  const out: string[] = [];
  for (const city of confirmedCities()) out.push(`gutter cleaning in ${city.name}`);
  for (const region of servedRegions()) out.push(`gutter cleaning ${region}`);
  if (confirmedServices.some((s) => s.slug === "downspout-clearing")) out.push("downspout clearing");
  return out;
}

export function allKeywords(): string[] {
  return [...coreKeywords, ...conditionalKeywords()];
}

/** Primary topic per page. */
export const primaryTopic: Record<string, string> = {
  "/": "gutter cleaning Bay Area",
  "/services/gutter-cleaning": "residential gutter cleaning",
  "/service-area": "local gutter cleaner",
  "/faq": "gutter maintenance",
  "/guides": "gutter maintenance",
  "/guides/how-often-to-clean-gutters-bay-area": "gutter cleaning before the rainy season",
  "/guides/signs-of-clogged-gutters": "clogged gutters",
  "/guides/rainy-season-gutter-checklist": "gutter cleaning before the rainy season",
  "/quote": "gutter cleaning near me",
  "/about": "local gutter cleaner",
};
