import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** Reads the color tokens straight from globals.css so the test tracks the real values. */
const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
const token = (name: string) => {
  const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token ${name} not found`);
  return m[1];
};

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  const lin = (c: number) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const WHITE = "#ffffff";
const RED_800 = "#9f0712"; // Tailwind red-800 (form errors)

// [foreground, background, minimum ratio, where it is used]
const pairs: [string, string, number, string][] = [
  [token("navy"), WHITE, 4.5, "body text"],
  [token("navy"), token("off-white"), 4.5, "body text on alternate sections"],
  [token("steel"), WHITE, 4.5, "secondary text on white"],
  [token("muted"), token("off-white"), 4.5, "secondary text on off-white"],
  [token("steel-light"), token("navy"), 4.5, "secondary text on navy"],
  [token("steel-light"), token("navy-deep"), 4.5, "footer text"],
  [WHITE, token("navy"), 4.5, "text on navy"],
  [token("sky"), token("navy"), 4.5, "headline words and links on navy"],
  [token("sky"), token("navy-deep"), 4.5, "footer phone"],
  [token("navy"), token("sky"), 4.5, "button labels on sky"],
  [token("navy"), token("sky-deep"), 4.5, "button hover"],
  [RED_800, WHITE, 4.5, "form errors"],
];

describe("color contrast (WCAG AA)", () => {
  it.each(pairs)("%s on %s is at least %d:1 (%s)", (fg, bg, min) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(min);
  });

  it("steel on off-white fails AA, which is why muted exists", () => {
    expect(contrast(token("steel"), token("off-white"))).toBeLessThan(4.5);
    expect(contrast(token("muted"), token("off-white"))).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it("sky on white fails AA, so sky text is only used on navy", () => {
    expect(contrast(token("sky"), WHITE)).toBeLessThan(3);
  });
});

/** Every file that uses sky text must be one that renders on a navy surface. */
function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory()
      ? sourceFiles(p)
      : p.endsWith(".tsx")
        ? [p]
        : [];
  });
}

describe("sky text placement", () => {
  it("only appears in components that use a navy background", () => {
    const offenders = sourceFiles(join(process.cwd(), "src")).filter((file) => {
      const src = readFileSync(file, "utf8");
      return /\btext-sky\b/.test(src) && !/bg-navy|surface-dark/.test(src);
    });
    expect(offenders).toEqual([]);
  });
});

describe("brand assets stay in sync", () => {
  it("brand.ts colors match the CSS tokens", async () => {
    const { colors } = await import("@/lib/brand");
    expect(colors.navy.toLowerCase()).toBe(token("navy"));
    expect(colors.navyDeep.toLowerCase()).toBe(token("navy-deep"));
    expect(colors.sky.toLowerCase()).toBe(token("sky"));
    expect(colors.steelLight.toLowerCase()).toBe(token("steel-light"));
  });

  it("the favicon is the GG mark", async () => {
    const { markSvg } = await import("@/lib/brand");
    expect(
      readFileSync(join(process.cwd(), "src/app/icon.svg"), "utf8").trim(),
    ).toBe(markSvg());
  });
});
