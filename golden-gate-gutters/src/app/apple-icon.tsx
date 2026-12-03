import { ImageResponse } from "next/og";
import { brandColors as c, logoDataUri } from "@/lib/logoSvg";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: c.navy }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoDataUri(c.orangeBright, c.cream)} width={150} height={128} alt="" />
      </div>
    ),
    size,
  );
}
