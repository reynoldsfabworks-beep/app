import type { Metadata } from "next";
import { business } from "@/content/business";
import type { PageCopy } from "@/content/pages";
import { absoluteUrl } from "./site";

type MetaInput = Pick<PageCopy, "title" | "description" | "path" | "absoluteTitle"> & {
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noindex?: boolean;
};

/**
 * Per-page metadata: unique title + description, canonical URL,
 * Open Graph and Twitter cards. The OG image comes from
 * app/opengraph-image.tsx automatically (do not set `images` here,
 * or it would override the generated image).
 */
export function pageMetadata(input: MetaInput): Metadata {
  const url = absoluteUrl(input.path);
  const fullTitle = input.absoluteTitle ? input.title : `${input.title} | ${business.name}`;
  return {
    title: input.absoluteTitle ? { absolute: input.title } : input.title,
    description: input.description,
    alternates: { canonical: url },
    openGraph: {
      type: input.type ?? "website",
      url,
      siteName: business.name,
      locale: "en_US",
      title: fullTitle,
      description: input.description,
      ...(input.type === "article"
        ? { publishedTime: input.publishedTime, modifiedTime: input.modifiedTime }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: input.description,
    },
    ...(input.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
