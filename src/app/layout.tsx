import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "#2563eb",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
import { Archivo_Black, Sora } from "next/font/google";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import CookieConsent from "@/components/layout/CookieConsent";
import ChristmasEdition from "@/components/layout/ChristmasEdition";
import ConsoleEasterEgg from "@/components/ConsoleEasterEgg";
import AdSenseScript from "@/components/ads/AdSenseScript";
import GoogleTagScript from "@/components/analytics/GoogleTagScript";

import { LibraryProvider } from "@/context/LibraryContext";
import { Providers } from "@/components/Providers";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Anime House - Catálogo, Notícias e Guia de Episódios",
  description: "O seu portal definitivo para organizar, descobrir e acompanhar as melhores obras da cultura pop.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Anime House",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://s4.anilist.co" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://graphql.anilist.co" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
      </head>
      <body className={`${sora.variable} ${archivoBlack.variable} min-h-screen flex flex-col`}>
        <AdSenseScript />
        <GoogleTagScript />
        <Providers>
          <LibraryProvider>
            <ConsoleEasterEgg />
            <Navbar />
            <main className="flex-grow pt-16">
              {children}
            </main>
            <Footer />
            <MobileBottomNav />
            <ChristmasEdition />
            <CookieConsent />
            <Toaster theme="dark" position="bottom-right" mobileOffset={{ bottom: '80px' }} richColors closeButton />
            <Analytics />
            <SpeedInsights />
          </LibraryProvider>
        </Providers>
      </body>
    </html>
  );
}
