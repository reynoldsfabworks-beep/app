import { notFound } from "next/navigation";
import { GiftCertificateView } from "@/components/tools/GiftCertificateView";
import { pages } from "@/content/pages";
import { bookingEnvPresent, bookingMode } from "@/lib/bookingStatus";
import { jobsOnline } from "@/lib/cta";
import { pageMetadata } from "@/lib/seo";
import { siteHost } from "@/lib/site";

const copy = pages.giftView;
const mode = bookingMode();

// Each certificate is private to whoever has its link: never in search results.
export const metadata = pageMetadata({ ...copy, noindex: true });

/** One gift certificate, from the code after # in its link, ready to print. */
export default function GiftViewPage() {
  // Gift certificates live in the booking database.
  if (mode === "off" && !bookingEnvPresent()) notFound();
  return (
    <div className="bg-off-white">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="print-hidden text-4xl">{copy.heading}</h1>
        <p className="print-hidden mt-3 max-w-2xl text-lg">{copy.answer}</p>
        <div className="mt-8">
          <GiftCertificateView
            demo={mode === "demo" && !bookingEnvPresent()}
            online={jobsOnline()}
            host={siteHost}
          />
        </div>
      </div>
    </div>
  );
}
