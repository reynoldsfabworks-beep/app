import { business } from "@config/business";
import { counties } from "@config/areas";
import {
  enabledServices,
  handyman,
  handymanTasks,
  type ServiceConfig,
} from "@config/services";

/**
 * Search phrases for the keywords meta tag. Google ignores that tag, but some
 * search engines and AI assistants read it, and it costs nothing. Built from
 * config, so it only names services and places the business really covers.
 * The words people search for are also written into the page text itself,
 * which is what counts most.
 */

/** "Bay Area" */
const area = business.region.replace(/^San Francisco /, "");

const unique = (list: string[]) => [...new Set(list)];

const offers = (slug: string) => enabledServices.some((s) => s.slug === slug);

/** Every page: the business, its main service and where it works. */
export function siteKeywords(): string[] {
  const services = enabledServices.map((s) => s.noun);
  return unique([
    business.name,
    "gutter cleaning",
    "gutter cleaning near me",
    "gutter cleaning service",
    `gutter cleaning ${business.region}`,
    `${area} gutter cleaning`,
    "gutter cleaners",
    "rain gutter cleaning",
    "clogged gutters",
    "overflowing gutters",
    ...services,
    ...services.map((s) => `${s} ${area}`),
    ...enabledServices.flatMap((s) => s.keywords ?? []),
    ...counties
      .filter((c) => c.tier === "core")
      .map((c) => `gutter cleaning ${c.name}`),
    ...(handyman.enabled
      ? [
          `handyman ${area}`,
          "home maintenance",
          ...handymanTasks.map((t) => t.name.toLowerCase()),
        ]
      : []),
    ...(business.freeQuotes ? ["free gutter cleaning quote"] : []),
  ]);
}

/** A city or county page: "gutter cleaning Fremont" and the like. */
export function placeKeywords(place: string): string[] {
  return unique([
    `gutter cleaning ${place}`,
    `gutter cleaning service ${place}`,
    `gutter cleaners ${place}`,
    ...(offers("gutter-guard-installation") ? [`gutter guards ${place}`] : []),
    ...(offers("downspout-flushing") ? [`downspout cleaning ${place}`] : []),
    ...(offers("gutter-repair") ? [`gutter repair ${place}`] : []),
    ...enabledServices
      .filter((s) => s.group !== "gutters")
      .flatMap((s) => [s.noun, ...(s.keywords ?? [])])
      .map((k) => `${k} ${place}`),
    business.name,
  ]);
}

/** A service page: "gutter guard installation Bay Area" and the like. */
export function serviceKeywords(service: ServiceConfig): string[] {
  return unique([
    service.noun,
    `${service.noun} near me`,
    `${service.noun} ${area}`,
    `${service.noun} cost`,
    ...(service.keywords ?? []).flatMap((k) => [k, `${k} ${area}`]),
    business.name,
  ]);
}
