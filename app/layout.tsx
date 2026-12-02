import type { Metadata, Viewport } from "next";
import { Barlow, JetBrains_Mono, Oswald } from "next/font/google";
import Intro from "@/components/Intro";
import HudCursor from "@/components/hud/HudCursor";
import "./globals.css";

const barlow = Barlow({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

const siteDescription =
  "Personal developer portfolio of Julian Paul Alzate – Fourth-year BS Information Technology student at STI College Fairview specializing in software development, web systems, and databases.";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Julian Paul Alzate | Developer Portfolio",
  description: siteDescription,
  alternates: { canonical: "/" },
  authors: [{ name: "Julian Paul Alzate" }],
  creator: "Julian Paul Alzate",
  keywords: [
    "Julian Paul Alzate",
    "Julian Paul",
    "Developer Portfolio",
    "BSIT STI College Fairview",
    "Software Developer",
    "Next.js",
    "Django",
    "Philippines",
  ],
  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "/",
    siteName: "Julian Paul Alzate Portfolio",
    title: "Julian Paul Alzate | Developer Portfolio",
    description: siteDescription,
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Julian Paul Alzate – Developer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Julian Paul Alzate | Developer Portfolio",
    description: siteDescription,
    images: ["/og.jpg"],
  },
  icons: {
    icon: [{ url: "/favicon-32%20(2).png", type: "image/png" }],
    shortcut: "/favicon-32%20(2).png",
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A0C0F",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${barlow.variable} ${oswald.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-canvas pt-11 text-fg font-sans antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(sessionStorage.getItem("intro-seen")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro="seen"}}catch(e){}',
          }}
        />
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <Intro />
        <HudCursor />
        <main id="main-content" tabIndex={-1}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[110] focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-canvas"
          >
            Skip to content
          </a>
          {children}
        </main>
      </body>
    </html>
  );
}
