import Link from "next/link";
import { business } from "@config/business";
import { handyman } from "@config/services";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { ServiceIcon } from "@/components/ui/icons";
import { jobsOnline } from "@/lib/cta";
import { showPlaceholders } from "@/lib/site";
import { formatList, pricesVisible } from "@/lib/format";
import { dollars, fromPrice, getOffer } from "@/lib/jobPrice";

/**
 * Handyman work and other home care needs. Lists the jobs from
 * config/services.ts in groups, with a call card for anything not listed.
 */
export function HandymanSection() {
  if (!handyman.enabled) return null;
  // Groups with an advertised job come first; quiet-only groups go last.
  const allQuiet = (g: (typeof handyman.groups)[number]) =>
    g.tasks.every((t) => t.quiet) ? 1 : 0;
  const groups = handyman.groups
    .filter((g) => g.tasks.length > 0)
    .sort((a, b) => allQuiet(a) - allQuiet(b));
  const online = jobsOnline();
  const prices = pricesVisible();
  return (
    <div className="grid gap-8">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-start">
        <div>
          <span className="grid size-12 place-items-center rounded-xl bg-sky text-navy">
            <ServiceIcon name={handyman.icon} className="size-7" />
          </span>
          <p className="mt-5 text-lg">
            Besides gutters, {business.name} takes on other home care needs
            {groups.length > 0
              ? `: ${formatList(groups.map((g) => g.name.toLowerCase()))}`
              : ""}
            . Tell us what needs doing, add a photo if it helps, and we will let
            you know whether we can take it on and what it would cost.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <QuoteButton service={handyman.slug}>Describe your job</QuoteButton>
          </div>
        </div>
        <div className="surface-dark rounded-card bg-navy p-6 text-white">
          <h3 className="text-xl">Not sure if it is a job for us?</h3>
          <p className="mt-2 text-steel-light">
            Call or text and describe it. If it is not something we do, we will
            tell you straight away.
          </p>
          <div className="mt-4">
            <CallButton location="handyman" />
          </div>
        </div>
      </div>

      {groups.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <li
              key={g.name}
              className="rounded-card border border-line bg-white p-5 shadow-sm"
            >
              <h3 className="text-lg">{g.name}</h3>
              <ul className="mt-3 grid gap-3">
                {g.tasks.map((t) => {
                  // Jobs with a set price link to booking (or the quote form).
                  const o = t.offer && prices ? getOffer(t.offer) : undefined;
                  return (
                    <li key={t.name}>
                      <span className="block font-semibold text-navy">
                        {t.name}
                      </span>
                      <span className="text-muted">{t.description}</span>
                      {o ? (
                        <Link
                          href={online ? `/book?offer=${o.id}` : "/quote"}
                          className="mt-1 block font-semibold text-navy underline"
                        >
                          From {dollars(fromPrice(o))}
                          {online ? ", see your price" : ", get a quote"}
                          <span className="sr-only">
                            : {t.name.toLowerCase()}
                          </span>
                        </Link>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      ) : showPlaceholders ? (
        <p className="rounded-card border-2 border-dashed border-steel p-5 text-muted">
          Placeholder: the handyman jobs you offer go here as cards. Add them to{" "}
          <code>handyman.groups</code> in config/services.ts.
        </p>
      ) : null}
    </div>
  );
}
