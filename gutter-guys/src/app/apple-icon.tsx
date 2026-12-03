import { ImageResponse } from "next/og";
import { markSvg, svgDataUri } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the GG mark, full bleed (iOS adds its own rounded corners). */
export default function AppleIcon() {
  return new ImageResponse(
    <img src={svgDataUri(markSvg({ rounded: false }))} width={180} height={180} alt="" />,
    size,
  );
}
