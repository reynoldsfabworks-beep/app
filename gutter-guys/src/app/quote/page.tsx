import { business } from "@config/business";
import { PageIntro } from "@/components/layout/PageIntro";
import { QuoteForm } from "@/components/tools/QuoteForm";
import { CallButton } from "@/components/ui/buttons";
import { CameraIcon, CheckIcon, PhoneIcon } from "@/components/ui/icons";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

const copy = pages.quote;

export const metadata = pageMetadata(copy);

const tips = [
  "A city is enough for a price; we only need the full address to book.",
  "Photos from the ground help: the gutters, any sagging, and trees over the roof.",
  "Tell us the number of stories and anything tricky about access.",
];

export default function QuotePage() {
  return (
    <>
      <PageIntro heading={copy.heading} answer={copy.answer} trail={[{ name: "Request a quote", path: copy.path }]}>
        <CallButton location="quote-intro" />
      </PageIntro>
      <div className="bg-off-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.6fr_1fr]">
          <QuoteForm />
          <aside aria-labelledby="quote-tips" className="grid content-start gap-6">
            <div className="rounded-card bg-white p-6 ring-1 ring-line">
              <h2 id="quote-tips" className="text-xl">
                Tips for a fast, accurate quote
              </h2>
              <ul className="mt-4 grid gap-3">
                {tips.map((t, i) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sky">
                      {i === 1 ? <CameraIcon className="size-4" /> : <CheckIcon className="size-4" />}
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="surface-dark rounded-card bg-navy p-6 text-white">
              <p className="flex items-center gap-2 font-display text-xl">
                <PhoneIcon className="size-5" /> Rather talk?
              </p>
              <p className="mt-2 text-steel-light">Call {business.name} and we can sort out a price on the phone.</p>
              <div className="mt-4">
                <CallButton location="quote-aside" />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
