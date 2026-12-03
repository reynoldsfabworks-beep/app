import { cacheLife } from "next/cache";
import { seasonForMonth, seasons } from "@/content/checklist";
import { bayAreaMonth } from "@/lib/season";
import { ChecklistItems } from "./ChecklistItems";

/** Month is read inside a cached function, so the page stays static and refreshes daily. */
async function currentSeasonId(): Promise<string> {
  "use cache";
  cacheLife("days");
  return seasonForMonth(bayAreaMonth(new Date())).id;
}

/**
 * Seasonal "rain-ready" checklist. The current season opens first; every
 * season's list is in the HTML. Ticks are saved in the browser only.
 */
export async function RainReadyChecklist({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const currentId = await currentSeasonId();
  const ordered = [...seasons.filter((s) => s.id === currentId), ...seasons.filter((s) => s.id !== currentId)];
  const H = headingLevel === 2 ? "h2" : "h3";

  return (
    <div className="rounded-card bg-off-white p-5 ring-1 ring-line sm:p-8">
      <H className="text-2xl sm:text-3xl">Rain-ready checklist</H>
      <p className="mt-2 text-muted">A quick to-do list for each Bay Area season. Ticks are saved on this device only.</p>
      <div className="mt-6 grid gap-3">
        {ordered.map((season, i) => (
          <details key={season.id} open={i === 0} className="faq-item rounded-card bg-white ring-1 ring-line">
            <summary className="flex min-h-14 items-center justify-between gap-4 px-5 py-3">
              <span>
                <span className="block font-display text-lg">{season.name}</span>
                <span className="block text-sm text-steel">
                  {season.months}
                  {i === 0 ? " · now" : ""}
                </span>
              </span>
              <span aria-hidden="true" className="faq-toggle grid size-8 shrink-0 place-items-center rounded-full bg-sky font-display text-xl">
                +
              </span>
            </summary>
            <div className="px-5 pb-5">
              <p className="text-steel">{season.intro}</p>
              <ChecklistItems seasonId={season.id} items={season.items} />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
