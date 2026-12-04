import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { business } from "@config/business";
import { brandLine } from "@/content/pages";
import { colors, markSvg, svgDataUri } from "@/lib/brand";

export const alt = `${brandLine}: gutter and window cleaning and home care in the ${business.region}. Call ${business.phone.display}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Loaded once at module scope so the image is prerendered at build time.
// (next/og reads TTF, OTF and WOFF, not WOFF2.)
const display = await readFile(join(process.cwd(), "src/assets/fonts/Rubik-ExtraBold.woff"));
const body = await readFile(join(process.cwd(), "src/assets/fonts/Barlow-SemiBold.ttf"));

/** The share image is the logo sign: mark and wordmark on navy, phone on a sky band. */
export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: colors.navy, fontFamily: "Rubik" }}>
        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", gap: 72, padding: "0 64px" }}>
          <img src={svgDataUri(markSvg())} width={340} height={340} alt="" />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "stretch", transform: "skewX(-10deg)" }}>
              <div style={{ display: "flex", justifyContent: "center", fontSize: 132, lineHeight: 1, color: colors.white }}>GUTTER</div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginTop: 10,
                  padding: "4px 24px 8px",
                  borderRadius: 16,
                  background: colors.sky,
                  color: colors.navy,
                  fontSize: 132,
                  lineHeight: 1,
                }}
              >
                GUYS
              </div>
            </div>
            <div style={{ display: "flex", marginTop: 30, fontFamily: "Barlow", fontSize: 26, letterSpacing: 4, color: colors.steelLight }}>
              {business.tagline.toUpperCase()}
            </div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: 170,
            background: colors.sky,
            color: colors.navy,
            fontSize: 118,
          }}
        >
          {business.phone.display}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Rubik", data: display, weight: 800, style: "normal" },
        { name: "Barlow", data: body, weight: 600, style: "normal" },
      ],
    },
  );
}
