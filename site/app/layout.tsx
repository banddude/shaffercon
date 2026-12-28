import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ASSET_PATH, COMPANY_SHARE_IMAGE } from "./config";
import HeaderWrapper from "@/app/components/HeaderWrapper";
import FooterWrapper from "@/app/components/FooterWrapper";
import { LocalBusinessSchema } from "@/app/components/StructuredData";
import { Analytics } from "@/app/components/Analytics";
import { AnalyticsEvents } from "@/app/components/AnalyticsEvents";
import { SearchConsoleVerification } from "@/app/components/SearchConsoleVerification";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const description = "Los Angeles electrical contractor for load studies, EV charging, panel upgrades and facilities work. Call Shaffer Construction at (323) 642-8509.";

export const metadata: Metadata = {
  metadataBase: new URL("https://shaffercon.com"),
  title: {
    default: "Los Angeles Electrical Contractor | Shaffer Construction",
    template: "%s | Shaffer Construction",
  },
  description,
  applicationName: "Shaffer Construction",
  authors: [{ name: "Mike Shaffer", url: "https://shaffercon.com/about-us/" }],
  creator: "Mike Shaffer",
  publisher: "Shaffer Construction, Inc.",
  keywords: [
    "Los Angeles electrical contractor",
    "Los Angeles general contractor",
    "licensed electrician Los Angeles",
    "EV charger installation Los Angeles",
    "commercial EV charging",
    "residential EV charger installation",
    "Altadena fire rebuild",
    "Pasadena fire rebuild",
    "electrical load study",
    "LED retrofit Los Angeles",
    "statewide facilities maintenance California",
    "CSLB 994593",
    "Shaffer Construction",
    "Mike Shaffer electrician",
  ],
  category: "Electrical & General Contracting",
  alternates: {
    canonical: "https://shaffercon.com",
  },
  icons: {
    icon: "/images/shaffer-logo-mini.png",
    apple: "/images/shaffer-logo-mini.png",
  },
  openGraph: {
    title: "Los Angeles Electrical Contractor | Shaffer Construction",
    description,
    url: "https://shaffercon.com",
    siteName: "Shaffer Construction",
    locale: "en_US",
    images: [COMPANY_SHARE_IMAGE],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Los Angeles Electrical Contractor | Shaffer Construction",
    description,
    images: [COMPANY_SHARE_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  verification: {
    other: {
      "geo.region": "US-CA",
      "geo.placename": "Los Angeles",
      "geo.position": "34.0736;-118.3215",
      ICBM: "34.0736, -118.3215",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-US">
      <head>
        <link rel="preload" href={ASSET_PATH("/fonts/manrope-latin.woff2")} as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href={ASSET_PATH("/fonts/barlow-condensed-bold-latin.woff2")} as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="alternate" type="application/rss+xml" href={ASSET_PATH("/rss.xml")} title="Shaffer Construction Industry Insights" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(new URLSearchParams(location.search).get('embed')==='1'){document.documentElement.classList.add('sc-embed');}}catch(e){}`,
          }}
        />

        <LocalBusinessSchema />
        <SearchConsoleVerification />
      </head>
      <body
        id="top" className="min-h-screen transition-colors duration-300"
        style={{
          background: "var(--background)",
          color: "var(--text)",
        }}
      >
        <a className="sc-light sc-skip" href="#site-content">Skip to content</a>
        <HeaderWrapper />
        <div id="site-content" tabIndex={-1}>{children}</div>
        <FooterWrapper />
        <Analytics />
        <AnalyticsEvents />
      </body>
    </html>
  );
}
