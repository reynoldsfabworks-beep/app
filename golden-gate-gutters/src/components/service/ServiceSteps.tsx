import type { Service } from "@/content/services";
import { CheckIcon } from "@/components/ui/icons";

/** "What's included" list and the three plain steps, from services.ts. */
export function ServiceIncludes({ service }: { service: Service }) {
  if (service.includes.length === 0) return null;
  return (
    <ul className="grid gap-3">
      {service.includes.map((item) => (
        <li key={item} className="flex gap-3 text-lg">
          <CheckIcon className="mt-1 size-5 shrink-0 text-orange" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function ServiceSteps({ service, headingLevel = 3 }: { service: Service; headingLevel?: 3 | 4 }) {
  const H = headingLevel === 3 ? "h3" : "h4";
  return (
    <ol className="grid gap-6 md:grid-cols-3">
      {service.steps.map((step, i) => (
        <li key={step.title} className="rounded-card border border-line bg-white p-6">
          <span className="font-display text-5xl font-extrabold leading-none text-orange" aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <H className="mt-4 text-2xl text-navy">
            <span className="sr-only">Step {i + 1}: </span>
            {step.title}
          </H>
          <p className="mt-2 text-muted">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
