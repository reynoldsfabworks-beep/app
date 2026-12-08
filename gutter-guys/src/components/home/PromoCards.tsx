import { PromoButton } from "@/components/promos/PromoButton";
import { jobsOnline } from "@/lib/cta";
import { isPromoOff, promoBookNote } from "@/lib/promoDiscount";
import { promoDay, type PublicPromo } from "@/lib/promos";

/**
 * Running promotions the owner set to show on the home page, up to three,
 * under the quick facts. Nothing shows when none is running.
 */
export function PromoCards({ promos }: { promos: PublicPromo[] }) {
  const shown = promos.filter((p) => p.place !== "banner").slice(0, 3);
  if (shown.length === 0) return null;
  const online = jobsOnline();
  return (
    <section
      aria-labelledby="offers-heading"
      className="border-b border-line bg-off-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h2 id="offers-heading" className="text-2xl">
          Offers and news
        </h2>
        <ul
          className={`mt-4 grid gap-4 ${shown.length === 1 ? "max-w-xl" : shown.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}
        >
          {shown.map((p) => (
            <li
              key={p.id}
              className="flex flex-col rounded-card border border-line bg-white p-5"
            >
              <h3 className="text-xl">{p.headline}</h3>
              {p.body ? <p className="mt-2">{p.body}</p> : null}
              {online && isPromoOff(p.off) ? (
                <p className="mt-2 font-semibold">{promoBookNote(p.off)}</p>
              ) : null}
              <p className="mt-2 text-sm text-muted">
                Ends {promoDay(p.ends)}.
              </p>
              <p className="mt-auto pt-3">
                <PromoButton
                  link={p.link}
                  headline={p.headline}
                  className="font-semibold text-navy underline"
                />
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
