import { siteConfig } from "@/content/site";
import { LogoMark } from "@/components/brand/LogoMark";
import { QuoteButton, CallButton } from "@/components/ui/buttons";
import { DropIcon } from "@/components/ui/icons";
import { entitySentence } from "@/lib/site";

/** Fixed positions so server and client render identically (no randomness). */
const streaks = [
  { left: 4, delay: 0, duration: 1.9 },
  { left: 11, delay: 1.1, duration: 2.3 },
  { left: 19, delay: 0.5, duration: 2.1 },
  { left: 27, delay: 1.6, duration: 2.5 },
  { left: 36, delay: 0.2, duration: 2.0 },
  { left: 44, delay: 1.3, duration: 2.4 },
  { left: 53, delay: 0.8, duration: 2.2 },
  { left: 61, delay: 1.9, duration: 2.6 },
  { left: 69, delay: 0.4, duration: 2.0 },
  { left: 77, delay: 1.4, duration: 2.3 },
  { left: 85, delay: 0.9, duration: 2.1 },
  { left: 93, delay: 1.7, duration: 2.5 },
  { left: 98, delay: 0.6, duration: 2.2 },
];

export function Hero({ headingId = "hero-heading" }: { headingId?: string }) {
  const { eyebrow, headline, promise } = siteConfig.hero;
  return (
    <section aria-labelledby={headingId} className="surface-dark relative isolate overflow-hidden bg-navy text-cream">
      {/* Decorative rain. Hidden from assistive tech; stops for reduced-motion users. */}
      <div className="rain absolute inset-0 -z-10" aria-hidden="true">
        {streaks.map((s) => (
          <span
            key={s.left}
            className="rain__streak"
            style={{ left: `${s.left}%`, animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }}
          />
        ))}
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <p className="mb-4 text-sm uppercase tracking-[0.2em] text-gold">{eyebrow}</p>
          <h1 id={headingId} className="text-[3.1rem] leading-[0.95] text-cream sm:text-7xl lg:text-[5.5rem]">
            {headline[0]}
            <span className="block text-orange-bright">{headline[1]}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-cream sm:text-xl">{promise}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <QuoteButton />
            <CallButton location="hero" variant="outlineDark" />
          </div>
          <p className="mt-8 max-w-xl text-sm text-cream/85">{entitySentence()}</p>
        </div>

        <div className="relative mx-auto w-full max-w-[22rem] lg:max-w-none" aria-hidden="true">
          <LogoMark className="w-full" bridgeColor="var(--color-orange-bright)" baseColor="var(--color-cream)" />
          <span className="rain__drop absolute left-1/2 top-[77%] w-[12.5%] -translate-x-1/2 text-cream" style={{ animationDelay: "0.6s" }}>
            <DropIcon className="w-full" />
          </span>
        </div>
      </div>
    </section>
  );
}
