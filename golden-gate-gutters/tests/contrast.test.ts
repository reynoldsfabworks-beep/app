import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** Reads the color tokens straight from globals.css so the test tracks the real values. */
const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
const token = (name: string) => {
  const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token ${name} not found`);
  return m[1];
};

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const WHITE = "#ffffff";
const ERROR = "#a3300d";

// [foreground, background, minimum ratio, where it is used]
const pairs: [string, string, number, string][] = [
  [token("navy"), token("cream"), 4.5, "body text"],
  [token("navy"), token("cream-deep"), 4.5, "body text on alternate sections"],
  [token("navy"), WHITE, 4.5, "text on cards"],
  [token("muted"), token("cream"), 4.5, "secondary text"],
  [token("muted"), token("cream-deep"), 4.5, "secondary text on alternate sections"],
  [token("muted"), WHITE, 4.5, "hints on cards"],
  [WHITE, token("orange"), 4.5, "primary button label"],
  [WHITE, token("orange-hover"), 4.5, "primary button hover"],
  [token("cream"), token("navy"), 4.5, "text on navy"],
  [token("cream"), token("navy-deep"), 4.5, "season banner"],
  [token("gold"), token("navy"), 4.5, "eyebrows and focus ring on navy"],
  [token("gold"), token("navy-deep"), 4.5, "banner link"],
  [token("orange"), token("cream"), 3, "large headings and wordmark only"],
  [token("orange-bright"), token("navy"), 3, "large headings and graphics on navy only"],
  [token("orange-hover"), token("cream"), 4.5, "FAQ question hover"],
  [ERROR, WHITE, 4.5, "form errors"],
];

describe("WCAG AA contrast", () => {
  it.each(pairs.map(([fg, bg, min, use]) => [use, fg, bg, min] as const))("%s (%s on %s) >= %s:1", (_use, fg, bg, min) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(min);
  });
});
