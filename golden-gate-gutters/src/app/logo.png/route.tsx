import { ImageResponse } from "next/og";
import { brandColors as c, logoDataUri } from "@/lib/logoSvg";

/**
 * 512x512 PNG of the mark, used as the logo in JSON-LD. Prerendered at build.
 * When final logo files arrive in /public/brand, point `logoPath` in
 * src/lib/site.ts at the new file and delete this route.
 */
export async function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: c.cream }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by next/og, not the browser */}
        <img src={logoDataUri(c.orange, c.navy)} width={440} height={374} alt="" />
      </div>
    ),
    { width: 512, height: 512 },
  );
}
