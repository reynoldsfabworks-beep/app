import Link from "next/link";
import type { Guide } from "@/content/guides";
import { ArrowIcon } from "@/components/ui/icons";

export function GuideCards({ guides, headingLevel = 3 }: { guides: Guide[]; headingLevel?: 2 | 3 }) {
  if (guides.length === 0) return null;
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {guides.map((g) => (
        <li key={g.slug}>
          <Link
            href={`/guides/${g.slug}`}
            className="group flex h-full flex-col rounded-card border-2 border-line bg-white p-6 no-underline transition-colors hover:border-navy"
          >
            <H className="text-2xl text-navy">{g.title}</H>
            <p className="mt-3 flex-1 text-muted">{g.description}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-navy">
              Read the guide <ArrowIcon className="size-5 text-orange transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
