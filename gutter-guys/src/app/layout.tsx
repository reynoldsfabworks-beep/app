import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Barlow, Rubik } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { business } from "@config/business";
import { pages } from "@/content/pages";
import { siteGraph } from "@/lib/schema";
import { siteUrl } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileCallBar } from "@/components/layout/MobileCallBar";
import "./globals.css";

// Every public page is fully prerendered, so its whole text is in the initial HTML.
export const ensureStatic = "navigation";

const rubik = Rubik({
  weight: "800",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-rubik",
});

const barlow = Barlow({
  weight: ["400", "600"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-barlow",
});

/** Vercel sets VERCEL=1 during its builds; the analytics scripts only exist there. */
const onVercel = process.env.VERCEL === "1";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: pages.home.title,
  description: pages.home.description,
  applicationName: business.name,
  formatDetection: { telephone: false },
  // Search Console / Bing verification: set these env vars in Vercel, no code change needed.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
};

export const viewport: Viewport = {
  themeColor: "#102A48",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-US" className={`${rubik.variable} ${barlow.variable}`}>
      <body className="flex min-h-dvh flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <JsonLd data={siteGraph()} />
        <SiteHeader />
        <main id="main" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
        <MobileCallBar />
        {onVercel ? (
          <Suspense fallback={null}>
            <Analytics />
            <SpeedInsights />
          </Suspense>
        ) : null}
      </body>
    </html>
  );
}
