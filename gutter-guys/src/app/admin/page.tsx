import { notFound } from "next/navigation";
import { PageIntro } from "@/components/layout/PageIntro";
import { AdminCalendar } from "@/components/tools/AdminCalendar";
import { pages } from "@/content/pages";
import { bookingEnvPresent, bookingMode } from "@/lib/bookingStatus";
import { pageMetadata } from "@/lib/seo";

const copy = pages.admin;
const mode = bookingMode();

// The owner's page. Never in search results, never linked from the site.
export const metadata = pageMetadata({ ...copy, noindex: true });

export default function AdminPage() {
  // Exists once the database and owner password are set (or in previews).
  const ready = bookingEnvPresent();
  if (!ready && mode !== "demo") notFound();
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} />
      <div className="bg-off-white">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
          <AdminCalendar demo={!ready} />
        </div>
      </div>
    </>
  );
}
