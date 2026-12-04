import type { Metadata } from "next";
import { business } from "@config/business";
import { siteKeywords } from "@/content/keywords";
import { brandTitle } from "@/content/pages";
import { absoluteUrl } from "./site";

export type MetaInput = {
  title: string;
  description: string;
  path: string;
  /** Use the title as-is, without the brand suffix. */
  absoluteTitle?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noindex?: boolean;
  /** Search phrases for this page; the site-wide list when left out. */
  keywords?: string[];
};

export const titleSuffix = ` | ${brandTitle}`;

export function fullTitle(input: Pick<MetaInput, "title" | "absoluteTitle">): string {
  return input.absoluteTitle ? input.title : `${input.title}${titleSuffix}`;
}

/**
 * Per-page metadata: unique title and description, canonical URL, Open Graph
 * and Twitter cards. The share image comes from app/opengraph-image.tsx
 * automatically (setting `images` here would override it).
 */
export function pageMetadata(input: MetaInput): Metadata {
  const url = absoluteUrl(input.path);
  const title = fullTitle(input);
  return {
    title: { absolute: title },
    description: input.description,
    keywords: input.keywords ?? siteKeywords(),
    alternates: { canonical: url },
    openGraph: {
      type: input.type ?? "website",
      url,
      siteName: business.name,
      locale: "en_US",
      title,
      description: input.description,
      ...(input.type === "article" ? { publishedTime: input.publishedTime, modifiedTime: input.modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description: input.description },
    ...(input.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
