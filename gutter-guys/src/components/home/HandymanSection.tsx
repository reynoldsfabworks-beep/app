import { business } from "@config/business";
import { handyman } from "@config/services";
import { CallButton, QuoteButton } from "@/components/ui/buttons";
import { ServiceIcon } from "@/components/ui/icons";
import { showPlaceholders } from "@/lib/site";

/**
 * Handyman work and other home care needs. Lists the jobs from
 * config/services.ts; until there are any, it invites people to describe
 * the job instead of guessing what is offered.
 */
export function HandymanSection() {
  if (!handyman.enabled) return null;
  const tasks = handyman.tasks;
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-start">
      <div>
        <span className="grid size-12 place-items-center rounded-xl bg-sky text-navy">
          <ServiceIcon name={handyman.icon} className="size-7" />
        </span>
        <p className="mt-5 text-lg">
          Besides gutters, {business.name} helps with other home care needs:
          small repairs and odd jobs around the house. Tell us what needs doing,
          add a photo if it helps, and we will let you know whether we can take
          it on and what it would cost.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <QuoteButton href={`/quote?service=${handyman.slug}`}>
            Describe your job
          </QuoteButton>
        </div>
      </div>
      {tasks.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {tasks.map((t) => (
            <li
              key={t.name}
              className="rounded-card border border-line bg-white p-5 shadow-sm"
            >
              <h3 className="text-lg">{t.name}</h3>
              <p className="mt-2 text-steel">{t.description}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid gap-4">
          {showPlaceholders ? (
            <p className="rounded-card border-2 border-dashed border-steel p-5 text-muted">
              Placeholder: the handyman jobs you offer go here as cards. Add
              them to <code>handyman.tasks</code> in config/services.ts.
            </p>
          ) : null}
          <div className="surface-dark rounded-card bg-navy p-6 text-white">
            <h3 className="text-xl">Not sure if it is a job for us?</h3>
            <p className="mt-2 text-steel-light">
              Call and describe it. If it is not something we do, we will tell
              you straight away.
            </p>
            <div className="mt-4">
              <CallButton location="handyman" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
