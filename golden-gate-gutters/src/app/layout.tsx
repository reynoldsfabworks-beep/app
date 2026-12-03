import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { business } from "@/content/business";
import { pages } from "@/content/pages";
import { siteUrl } from "@/lib/site";
import { mainNav } from "@/lib/nav";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SeasonBanner } from "@/components/layout/SeasonBanner";
import { MobileCallBar } from "@/components/layout/MobileCallBar";
import "./globals.css";

// Every page must be fully prerendered, so its whole text is in the initial HTML.
export const ensureStatic = "navigation";

const barlow = Barlow({
  weight: "600",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-barlow",
});

const barlowCondensed = Barlow_Condensed({
  weight: "800",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-barlow-condensed",
});

/** Vercel sets VERCEL=1 during its builds. */
const onVercel = process.env.VERCEL === "1";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: pages.home.title,
    template: `%s | ${business.name}`,
  },
  description: pages.home.description,
  applicationName: business.name,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#12304a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const nav = mainNav();
  return (
    <html lang="en-US" className={`${barlow.variable} ${barlowCondensed.variable}`}>
      <body className="flex min-h-dvh flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <SeasonBanner />
        <SiteHeader nav={nav} />
        <main id="main" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter nav={nav} />
        <MobileCallBar />
        {/* Only on Vercel: the scripts are served by Vercel and 404 anywhere else. */}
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
