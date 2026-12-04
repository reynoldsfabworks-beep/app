import type { ReactNode } from "react";
import { business } from "@config/business";
import { counties } from "@config/areas";
import {
  CalendarIcon,
  ClockIcon,
  MapIcon,
  PhoneIcon,
  ShieldIcon,
} from "@/components/ui/icons";
import { CallLink } from "@/components/ui/CallLink";
import { formatHours } from "@/lib/hours";
import { workPromise } from "@/lib/workPromise";

type Fact = { icon: ReactNode; text: ReactNode };

/**
 * Only real facts from config/business.ts. License, insurance, years and
 * ratings appear only when they are filled in.
 */
export function trustFacts(): Fact[] {
  const core = counties.filter((c) => c.tier === "core").length;
  const nearby = counties.length - core;
  // No base city here: Jacob wants the region first (Dec 2026).
  const facts: Fact[] = [
    {
      icon: <MapIcon className="size-5" />,
      text: `${core === 9 ? "All 9" : core} Bay Area counties${nearby > 0 ? ` + ${nearby} nearby` : ""}`,
    },
  ];
  if (business.hours?.length)
    facts.push({
      icon: <ClockIcon className="size-5" />,
      text: formatHours(business.hours),
    });
  if (business.license) {
    facts.push({
      icon: <ShieldIcon className="size-5" />,
      text: `${business.license.label} #${business.license.number}`,
    });
  }
  if (business.insurance)
    facts.push({
      icon: <ShieldIcon className="size-5" />,
      text: business.insurance.short,
    });
  const promise = workPromise();
  if (promise)
    facts.push({
      icon: <ShieldIcon className="size-5" />,
      text: promise.short,
    });
  if (business.foundedYear)
    facts.push({
      icon: <CalendarIcon className="size-5" />,
      text: `Since ${business.foundedYear}`,
    });
  // No star average: the site shows reviews the owner picks, so an average
  // of them could overstate the rating (FTC review rule). See the reviews section.
  facts.push({
    icon: <PhoneIcon className="size-5" />,
    text: (
      <CallLink
        location="trust-strip"
        className="font-semibold text-navy no-underline hover:underline"
      >
        {business.phone.display}
      </CallLink>
    ),
  });
  return facts;
}

export function TrustStrip() {
  const facts = trustFacts();
  return (
    <div className="border-b border-line bg-white">
      <ul
        aria-label="Quick facts"
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-5 sm:px-6"
      >
        {facts.map((f, i) => (
          <li
            key={i}
            className="flex items-center gap-2 font-semibold text-navy"
          >
            <span className="grid size-8 place-items-center rounded-full bg-sky text-navy">
              {f.icon}
            </span>
            {f.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
