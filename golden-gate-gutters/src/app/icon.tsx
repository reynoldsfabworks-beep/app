import { ImageResponse } from "next/og";
import { brandColors as c, logoDataUri } from "@/lib/logoSvg";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Favicon: the mark on a cream tile so it reads on light and dark tabs. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: c.cream, borderRadius: 12 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoDataUri(c.orange, c.navy)} width={56} height={48} alt="" />
      </div>
    ),
    size,
  );
}
