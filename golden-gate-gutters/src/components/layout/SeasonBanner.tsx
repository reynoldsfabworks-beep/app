import Link from "next/link";
import { cacheLife } from "next/cache";
import { bayAreaMonth, seasonMessage } from "@/lib/season";
import { siteConfig } from "@/content/site";

/** Month is read inside a cached function so the page stays static and refreshes daily. */
async function currentSeasonMessage(): Promise<string> {
  "use cache";
  cacheLife("days");
  return seasonMessage(bayAreaMonth(new Date()));
}

export async function SeasonBanner() {
  const message = await currentSeasonMessage();
  return (
    <aside aria-label="Seasonal reminder" className="surface-dark bg-navy-deep text-cream">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-sm sm:px-6">
        <p>{message}</p>
        <Link href="/quote" className="text-gold underline decoration-2 underline-offset-4 hover:text-white">
          {siteConfig.cta.quote}
        </Link>
      </div>
    </aside>
  );
}
