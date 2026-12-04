import { notFound } from "next/navigation";
import { PageIntro } from "@/components/layout/PageIntro";
import { ManageBooking } from "@/components/tools/ManageBooking";
import { pages } from "@/content/pages";
import { bookingMode, calendarEnvPresent } from "@/lib/bookingStatus";
import { pageMetadata } from "@/lib/seo";

const copy = pages.bookManage;
const mode = bookingMode();

// Private to each customer: never in search results.
export const metadata = pageMetadata({ ...copy, noindex: true });

export default function ManageBookingPage() {
  // Kept while the calendar is connected, so old cancel links still work.
  if (mode === "off" && !calendarEnvPresent()) notFound();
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
