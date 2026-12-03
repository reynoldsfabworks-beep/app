/**
 * "Rain-ready checklist": a short to-do list for each Bay Area season.
 * The page shows the current season first (by month, Pacific time).
 */

export type Season = {
  id: "fall" | "winter" | "spring" | "summer";
  name: string;
  months: string;
  /** Months (1-12) that belong to the season. */
  monthNumbers: number[];
  intro: string;
  items: string[];
};

export const seasons: Season[] = [
  {
    id: "fall",
    name: "Fall: get rain-ready",
    months: "September to November",
    monthNumbers: [9, 10, 11],
    intro: "The first storms usually arrive in October or November. Get the gutters ready before the big ones.",
    items: [
      "Book a gutter cleaning for after the leaves drop",
      "Check that every downspout empties away from the foundation",
      "Clear leaves from roof valleys and behind the chimney",
      "Look for sagging gutters or loose downspouts from the ground",
      "Trim branches that hang over the roof where you can",
    ],
  },
  {
    id: "winter",
    name: "Winter: storm season",
    months: "December to February",
    monthNumbers: [12, 1, 2],
    intro: "This is when the biggest storms hit. Watch your gutters work, and fix problems between storms.",
    items: [
      "Watch the gutters during a steady rain for overflow",
      "Check that water comes out the bottom of each downspout",
      "Look for puddles or washed-out soil along the foundation after a storm",
      "Check the crawl space or basement for water",
      "Clear new debris between storms, from the ground or with help",
    ],
  },
  {
    id: "spring",
    name: "Spring: after the rains",
    months: "March to May",
    monthNumbers: [3, 4, 5],
    intro: "Oaks shed old leaves, and fire season is coming. Clean up what winter left behind.",
    items: [
      "Clear debris that collected over the winter",
      "Book a second cleaning if oaks, pines or redwoods hang over the roof",
      "Look for winter damage: sagging runs, leaky seams, loose hangers",
      "Clear dry leaves from the roof and gutters before fire season",
    ],
  },
  {
    id: "summer",
    name: "Summer: dry season",
    months: "June to August",
    monthNumbers: [6, 7, 8],
    intro: "No rain, but dry debris in gutters is a fire risk, and fall calendars fill up fast.",
    items: [
      "Keep roofs and gutters clear of dry leaves and needles",
      "Schedule repairs while the weather is dry",
      "Book your fall gutter cleaning early",
    ],
  },
];

export function seasonForMonth(month: number): Season {
  return seasons.find((s) => s.monthNumbers.includes(month)) ?? seasons[0];
}
