/**
 * Brand colors and the GG mark, shared by the React logo, the favicon and
 * app icons, the schema logo and the social share image so they never drift.
 */

export const colors = {
  navy: "#102A48",
  navyDeep: "#0A1E36",
  sky: "#3BC1F0",
  white: "#FFFFFF",
  steel: "#6B7480",
  steelLight: "#B9C0C9",
  offWhite: "#F4F5F7",
} as const;

/**
 * The GG mark: two squared-off G letters over a gutter line, on a rounded
 * sky tile (viewBox 0 0 100 100). Stroke paths, so it stays crisp at 16px.
 */
export const mark = {
  viewBox: "0 0 100 100",
  tileRadius: 18,
  stroke: 8.5,
  letters: ["M46.5 26.75H16.75V58.75H42.25V42.75H30", "M87.5 26.75H57.75V58.75H83.25V42.75H71"],
  gutter: { x: 12.5, y: 72, width: 75, height: 5.5, rx: 2.75 },
} as const;

type MarkOptions = {
  /** Tile color. */
  tile?: string;
  /** Letter and gutter color. */
  ink?: string;
  /** Round the tile corners (off for iOS icons, which round themselves). */
  rounded?: boolean;
};

export function markSvg({ tile = colors.sky, ink = colors.navy, rounded = true }: MarkOptions = {}): string {
  const g = mark.gutter;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${mark.viewBox}">`,
    `<rect width="100" height="100" rx="${rounded ? mark.tileRadius : 0}" fill="${tile}"/>`,
    ...mark.letters.map(
      (d) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${mark.stroke}" stroke-linejoin="round"/>`,
    ),
    `<rect x="${g.x}" y="${g.y}" width="${g.width}" height="${g.height}" rx="${g.rx}" fill="${ink}"/>`,
    `</svg>`,
  ].join("");
}

export const svgDataUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
