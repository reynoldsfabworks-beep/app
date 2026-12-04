import { notFound } from "next/navigation";
import { PageIntro } from "@/components/layout/PageIntro";
import { ManageBooking } from "@/components/tools/ManageBooking";
import { pages } from "@/content/pages";
import { bookingEnvPresent, bookingMode } from "@/lib/bookingStatus";
import { pageMetadata } from "@/lib/seo";

const copy = pages.quoteManage;
const mode = bookingMode();

// Private to each customer: never in search results.
export const metadata = pageMetadata({ ...copy, noindex: true });

export default function ManageQuoteVisitPage() {
  // Kept while the database is connected, so old cancel links still work
  // if online booking is turned off.
  if (mode === "off" && !bookingEnvPresent()) notFound();
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} />
      <div className="bg-off-white">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          <ManageBooking demo={mode === "demo"} />
        </div>
      </div>
    </>
  );
}
