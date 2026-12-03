import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { business } from "@/content/business";
import { brandColors as c, logoDataUri } from "@/lib/logoSvg";

export const alt = `${business.name}: residential gutter cleaning in the ${business.areaName}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Loaded once at module scope so the image can be prerendered at build time.
const display = await readFile(join(process.cwd(), "src/assets/fonts/BarlowCondensed-ExtraBold.ttf"));
const body = await readFile(join(process.cwd(), "src/assets/fonts/Barlow-SemiBold.ttf"));

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: c.navy,
          padding: "72px 80px",
          fontFamily: "Barlow",
          color: c.cream,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: c.gold, textTransform: "uppercase" }}>
            Bay Area Gutter Cleaning
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 24, fontFamily: "Barlow Condensed", fontSize: 124, lineHeight: 0.92, textTransform: "uppercase" }}>
            <span>Golden Gate</span>
            <span style={{ color: c.orangeBright, letterSpacing: 18 }}>Gutters</span>
          </div>
          <div style={{ display: "flex", marginTop: 36, fontSize: 36 }}>{business.phone.display}</div>
          <div style={{ display: "flex", marginTop: 8, fontSize: 26, color: "rgba(247,243,234,0.85)" }}>{business.domain}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoDataUri(c.orangeBright, c.cream)} width={400} height={340} alt="" />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Barlow Condensed", data: display, weight: 800, style: "normal" },
        { name: "Barlow", data: body, weight: 600, style: "normal" },
      ],
    },
  );
}
