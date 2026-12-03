import { serializeJsonLd } from "@/lib/schema";

type JsonLdProps = { data: Record<string, unknown> | Record<string, unknown>[] };

/** Server-rendered structured data. A native <script>, not next/script, so it is in the initial HTML. */
export function JsonLd({ data }: JsonLdProps) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
