import { ImageResponse } from "next/og";
import { colors, markSvg, svgDataUri } from "@/lib/brand";

/**
 * 512 x 512 PNG of the GG mark, used as the logo in structured data.
 * Prerendered at build. Set business.logoFiles.square in config to use a
 * final logo file instead.
 */
export async function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: colors.white }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by next/og, not the browser */}
        <img src={svgDataUri(markSvg())} width={448} height={448} alt="" />
      </div>
    ),
    { width: 512, height: 512 },
  );
}
