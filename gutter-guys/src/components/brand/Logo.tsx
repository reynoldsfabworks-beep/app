import Image from "next/image";
import Link from "next/link";
import { business } from "@config/business";
import { CallLink } from "@/components/ui/CallLink";
import { BrandMark } from "./BrandMark";

type Tone = "dark" | "light";

/** GUYS in navy on the slanted sky bar, as on the logo. Same on dark and light backgrounds. */
function Guys({ block = false }: { block?: boolean }) {
  return (
    <span className={`relative ${block ? "block" : "inline-block"} px-[0.2em]`}>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-[0.04em] bottom-[-0.04em] rounded-[0.12em] bg-sky"
      />
      <span className="relative text-navy">GUYS</span>
    </span>
  );
}

/**
 * Wordmark "GUTTER GUYS" with the tagline. GUTTER is white on dark and navy on
 * light; GUYS always sits on its sky bar, so sky is never used as text on white.
 */
export function Wordmark({
  tone = "dark",
  layout = "inline",
  tagline = true,
  className = "",
}: {
  tone?: Tone;
  layout?: "inline" | "stacked";
  tagline?: boolean;
  className?: string;
}) {
  const dark = tone === "dark";
  const stacked = layout === "stacked";
  return (
    <span
      className={`flex flex-col leading-none ${stacked ? "items-center text-center" : ""} ${className}`}
    >
      <span
        className={`inline-block -skew-x-10 font-display tracking-[0.01em] whitespace-nowrap ${stacked ? "text-[2.75em]" : "text-[1.375em]"}`}
      >
        <span className={dark ? "text-white" : "text-navy"}>GUTTER</span>
        {stacked ? <span className="mt-[0.08em] block" /> : " "}
        <Guys block={stacked} />
      </span>
      {tagline ? (
        <span
          className={`whitespace-nowrap font-semibold uppercase ${stacked ? "mt-[1.1em] text-[0.5em] tracking-[0.16em]" : "mt-[0.45em] text-[0.42em] tracking-[0.12em]"} ${dark ? "text-steel-light" : "text-steel"}`}
        >
          {business.tagline}
        </span>
      ) : null}
    </span>
  );
}

/** Full logo linking home. Uses the final logo files from /public/brand when they are set in config. */
export function Logo({
  tone = "dark",
  className = "",
}: {
  tone?: Tone;
  className?: string;
}) {
  const file =
    tone === "dark" ? business.logoFiles.onDark : business.logoFiles.onLight;
  return (
    <Link
      href="/"
      className={`inline-flex min-w-0 items-center gap-2 no-underline min-[360px]:gap-3 ${className}`}
    >
      {file ? (
        <Image
          src={file.src}
          width={file.width}
          height={file.height}
          alt=""
          priority
          className="h-12 w-auto"
        />
      ) : (
        // The visible wordmark is hidden from screen readers; the sr-only name below is read once instead.
        <span aria-hidden="true" className="contents">
          <BrandMark className="size-9 shrink-0 min-[360px]:size-11 sm:size-12" />
          <Wordmark
            tone={tone}
            className="text-sm min-[360px]:text-base sm:text-lg"
          />
        </span>
      )}
      <span className="sr-only">
        {business.name}, {business.baseCity} gutter cleaning, home page
      </span>
    </Link>
  );
}

/**
 * The logo as a sign: mark and stacked wordmark on navy, phone number on a sky
 * band below. The phone band is a real call link.
 */
export function BrandSign({
  location,
  className = "",
}: {
  location: string;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-[1.25rem] bg-navy-deep shadow-2xl ring-1 ring-white/10 ${className}`}
    >
      <div
        className="flex items-center justify-center gap-5 px-6 py-8 sm:gap-7 sm:px-8"
        aria-hidden="true"
      >
        <BrandMark className="h-24 w-24 shrink-0 sm:h-32 sm:w-32" />
        <Wordmark
          tone="dark"
          layout="stacked"
          className="text-[0.95rem] sm:text-[1.15rem]"
        />
      </div>
      <CallLink
        location={location}
        className="block bg-sky px-4 py-3 text-center font-display text-3xl text-navy no-underline hover:bg-sky-deep sm:text-4xl"
      >
        {business.phone.display}
      </CallLink>
    </div>
  );
}
