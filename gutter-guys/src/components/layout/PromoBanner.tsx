import { PromoButton } from "@/components/promos/PromoButton";
import { publicPromos } from "@/lib/publicPromos";

/** Adds a period when the headline has no ending mark, so the body reads on. */
const withStop = (s: string) => (/[.!?:]$/.test(s) ? s : `${s}.`);

/**
 * The newest running promotion that the owner set to show as a bar, at the
 * top of every page. Nothing shows when none is running.
 */
export async function PromoBanner() {
  const promo = (await publicPromos()).find((p) => p.place !== "home");
  if (!promo) return null;
  return (
    <aside aria-label="Current offer" className="bg-sky text-navy">
      <p className="mx-auto max-w-6xl px-4 py-2.5 text-center sm:px-6">
        <strong>
          {promo.body ? withStop(promo.headline) : promo.headline}
        </strong>
        {promo.body ? ` ${promo.body}` : ""}{" "}
        <PromoButton
          link={promo.link}
          headline={promo.headline}
          className="font-semibold whitespace-nowrap text-navy underline"
        />
      </p>
    </aside>
  );
}
