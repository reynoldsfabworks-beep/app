import { business } from "@config/business";
import { PageIntro } from "@/components/layout/PageIntro";
import { AdminCalendar } from "@/components/tools/AdminCalendar";
import { pages } from "@/content/pages";
import {
  bookingEnvPresent,
  bookingMode,
  ownerPassword,
} from "@/lib/bookingStatus";
import { canEmailCustomers, emailConfig, isEmailConfigured } from "@/lib/email";
import { pageMetadata } from "@/lib/seo";
import { storeConfig } from "@/lib/store";

const copy = pages.admin;
const mode = bookingMode();

// The owner's page. Never in search results, never linked from the site.
export const metadata = pageMetadata({ ...copy, noindex: true });

/**
 * What is still missing before the calendar and reviews work. Shows only
 * yes/no for each setting, never a value.
 */
function SetupChecklist() {
  const email = emailConfig();
  const steps = [
    {
      done: Boolean(storeConfig()),
      title: "Add the free booking database",
      how: "In Vercel, open your project, then Storage, and add Upstash for Redis on the Free plan. Connect it to this project.",
    },
    {
      done: Boolean(ownerPassword()),
      title: "Set your owner password",
      how: "In Vercel, Settings, then Environment Variables: add ADMIN_PASSWORD, at least 12 characters. Mark it Sensitive.",
    },
    {
      done: isEmailConfigured(email),
      title: "Turn on email",
      how: `Make a free Resend account with ${business.email ?? "your business email"}, create an API key, and add it in Vercel as RESEND_API_KEY.`,
    },
  ];
  return (
    <div className="rounded-card bg-white p-5 ring-1 ring-line sm:p-7">
      <h2 className="text-2xl">Almost ready: 3 steps in Vercel</h2>
      <p className="mt-3">
        Your calendar and reviews switch on by themselves once these are done.
        Then redeploy (Vercel, Deployments, the three dots on the newest one,
        Redeploy) and open this page again. These steps are free.
      </p>
      <ol className="mt-6 grid gap-4">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span
              aria-hidden="true"
              className={`grid size-9 shrink-0 place-items-center rounded-full font-display ${s.done ? "bg-navy text-white" : "border-2 border-navy text-navy"}`}
            >
              {s.done ? "✓" : i + 1}
            </span>
            <span>
              <span className="block font-semibold">
                {s.title}
                <span className="font-normal text-muted">
                  {s.done ? " (done)" : " (not done yet)"}
                </span>
              </span>
              {s.done ? null : <span className="mt-1 block">{s.how}</span>}
            </span>
          </li>
        ))}
      </ol>
      {isEmailConfigured(email) && !canEmailCustomers(email) ? (
        <p className="mt-6 text-muted">
          Optional, later: to email customers their booking confirmation too,
          verify thegutter-guys.com in Resend and set QUOTE_FROM_EMAIL to &quot;
          {business.name} &lt;quotes@thegutter-guys.com&gt;&quot;. Until then
          customers see their confirmation on screen.
        </p>
      ) : null}
      <p className="mt-6">
        Step-by-step help is in docs/BOOKING_SETUP.md in your project.
      </p>
    </div>
  );
}

export default function AdminPage() {
  // Works once the database and owner password are set (or in previews).
  const ready = bookingEnvPresent();
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} />
      {/* data-owner-page hides the customer call bar (globals.css). */}
      <div className="bg-off-white" data-owner-page>
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
          {ready || mode === "demo" ? (
            <AdminCalendar demo={!ready} />
          ) : (
            <SetupChecklist />
          )}
        </div>
      </div>
    </>
  );
}
