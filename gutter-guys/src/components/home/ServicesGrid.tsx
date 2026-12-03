import Link from "next/link";
import { enabledServices } from "@config/services";
import { ArrowIcon, ServiceIcon } from "@/components/ui/icons";

/** One card per enabled service. */
export function ServicesGrid({ exclude }: { exclude?: string }) {
  const services = enabledServices.filter((s) => s.slug !== exclude);
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((s) => (
        <li key={s.slug}>
          <Link
            href={`/services/${s.slug}`}
            className="group flex h-full flex-col rounded-card border border-line bg-white p-6 text-navy no-underline shadow-sm transition-shadow hover:shadow-md"
          >
            <span className="grid size-12 place-items-center rounded-xl bg-sky text-navy">
              <ServiceIcon name={s.icon} className="size-7" />
            </span>
            <span className="mt-5 font-display text-xl">{s.name}</span>
            <span className="mt-2 text-steel">{s.summary}</span>
            <span className="mt-auto flex items-center gap-1 pt-5 font-semibold group-hover:underline">
              Learn more <span className="sr-only">about {s.noun}</span>
              <ArrowIcon className="size-4" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
