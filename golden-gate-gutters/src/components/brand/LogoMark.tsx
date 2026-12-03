type LogoMarkProps = {
  /** Towers, cables and suspenders. */
  bridgeColor?: string;
  /** Gutter channel and water drop. */
  baseColor?: string;
  /** Accessible name. Omit when the mark sits next to visible brand text. */
  title?: string;
  className?: string;
};

/**
 * Golden Gate Gutters mark: a suspension bridge on a gutter channel with a
 * water drop below. Geometry from the brand sheet (viewBox 160 x 136).
 */
export function LogoMark({
  bridgeColor = "var(--color-orange)",
  baseColor = "var(--color-navy)",
  title,
  className,
}: LogoMarkProps) {
  const a11y = title ? { role: "img" as const, "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg viewBox="0 0 160 136" xmlns="http://www.w3.org/2000/svg" className={className} {...a11y} focusable="false">
      {title ? <title>{title}</title> : null}
      <g fill={bridgeColor}>
        <rect x="32" y="18" width="5" height="72" />
        <rect x="43" y="18" width="5" height="72" />
        <rect x="32" y="32" width="16" height="4" />
        <rect x="32" y="50" width="16" height="4" />
        <rect x="32" y="68" width="16" height="4" />
        <rect x="30" y="15" width="20" height="3" />
        <rect x="112" y="18" width="5" height="72" />
        <rect x="123" y="18" width="5" height="72" />
        <rect x="112" y="32" width="16" height="4" />
        <rect x="112" y="50" width="16" height="4" />
        <rect x="112" y="68" width="16" height="4" />
        <rect x="110" y="15" width="20" height="3" />
      </g>
      <g fill="none" stroke={bridgeColor} strokeLinecap="round">
        <path d="M40 22Q80 130 120 22" strokeWidth="3.2" />
        <path d="M40 22Q18 62 4 90" strokeWidth="3.2" />
        <path d="M120 22Q142 62 156 90" strokeWidth="3.2" />
        <path strokeWidth="1.8" d="M56 57V90M64 67V90M72 74V90M80 76V90M88 74V90M96 67V90M104 57V90" />
      </g>
      <path fill={baseColor} d="M0 90H160V98Q160 105 153 105H7Q0 105 0 98Z" />
      <path fill={baseColor} d="M80 107C74 116 70 120 70 125A10 10 0 0 0 90 125C90 120 86 116 80 107Z" />
    </svg>
  );
}
