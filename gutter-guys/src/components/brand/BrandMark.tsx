import { colors, mark } from "@/lib/brand";

type BrandMarkProps = {
  className?: string;
  /** Accessible name. Leave empty when the mark sits next to the brand name. */
  title?: string;
};

/** The GG mark on its sky tile. Inline SVG, so it costs no request. */
export function BrandMark({ className, title }: BrandMarkProps) {
  const g = mark.gutter;
  return (
    <svg
      viewBox={mark.viewBox}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title || undefined}
      focusable="false"
    >
      <rect width="100" height="100" rx={mark.tileRadius} fill={colors.sky} />
      {mark.letters.map((d) => (
        <path key={d} d={d} fill="none" stroke={colors.navy} strokeWidth={mark.stroke} strokeLinejoin="round" />
      ))}
      <rect x={g.x} y={g.y} width={g.width} height={g.height} rx={g.rx} fill={colors.navy} />
    </svg>
  );
}
