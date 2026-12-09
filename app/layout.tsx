import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";

import { SiteChrome } from "@/components/site/site-chrome";
import { BackToTop } from "@/components/site/back-to-top";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { SITE_URL, SITE_NAME } from "@/lib/env";
import { SITE } from "@/lib/constants";

import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["SOFT", "WONK"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE.tagline}`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE.description,
  keywords: [
    "pet shop",
    "pet hotel",
    "adopsi hewan",
    "grooming",
    "klinik hewan",
    "pet cafe",
    "makanan kucing",
    "makanan anjing",
  ],
  openGraph: {
    title: `${SITE_NAME} — ${SITE.tagline}`,
    description: SITE.description,
    type: "website",
    locale: "id_ID",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE.tagline}`,
    description: SITE.description,
  },
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#255c43",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className={`${jakarta.variable} ${fraunces.variable}`}>
      <body className="min-h-screen antialiased">
        <a
          href="#konten"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-moss focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream-soft"
        >
          Lewati ke konten
        </a>
        <SiteChrome header={<SiteHeader />} footer={<SiteFooter />}>
          <main id="konten">{children}</main>
        </SiteChrome>
        <BackToTop />
      </body>
    </html>
  );
}
