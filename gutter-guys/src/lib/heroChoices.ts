import { offers } from "@config/offers";
import { enabledServices, getService } from "@config/services";
import { jobChipLabels, type HomeSeason } from "@/content/seasonal";
import { dollars, getOffer, offersFor } from "./jobPrice";
import { startingPriceFor } from "./startingPrice";

/** One job in the home page price card's picker. */
export type JobChoice = {
  label: string;
  /** Service slug for the quote form; "" for no service. */
  service: string;
  /** Offer id for the booking form; leave out for no offer. */
  offer?: string;
};

/** The season's job, then the next two featured jobs, then "Something else". */
export function heroChoices(season: HomeSeason): JobChoice[] {
  const first = getOffer(season.offer)?.service;
  const slugs = [...new Set([first ?? "", ...season.featured])]
    .filter(
      (s) =>
        jobChipLabels[s] &&
        enabledServices.some((e) => e.slug === s) &&
        offersFor(s).length > 0,
    )
    .slice(0, 3);
  return [
    ...slugs.map((s) => ({
      label: jobChipLabels[s],
      service: s,
      // The season's own offer, else the service's main offer, as ctaFor picks it.
      offer:
        s === first
          ? season.offer
          : (offers.find((o) => o.service === s) ?? offersFor(s)[0]).id,
    })),
    { label: "Something else", service: "" },
  ];
}

/** "Gutter cleaning from $150 and window cleaning from $129.", or "". */
export function heroPrices(choices: JobChoice[]): string {
  const parts = choices
    .filter((c) => c.service)
    .slice(0, 2)
    .flatMap((c) => {
      const from = startingPriceFor(c.service);
      const noun = getService(c.service)?.noun;
      return from && noun ? [`${noun} from ${dollars(from)}`] : [];
    });
  if (parts.length === 0) return "";
  const text = parts.join(" and ");
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}
