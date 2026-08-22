import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { site } from "@/config/site";
import { clerkAppearance } from "@/lib/clerk-appearance";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });
const instrumentSerif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "PEG Markets — AI Market Intelligence", template: "%s | PEG Markets" },
  description: site.description,
  applicationName: site.name,
  keywords: ["stock analysis", "market intelligence", "trend", "momentum", "relative strength", "PEG Score", "market regime"],
  openGraph: { type: "website", siteName: site.name, title: "PEG Markets — AI Market Intelligence", description: site.description, url: site.url, images: [{ url: "https://pegmarkets-og.backlinkbatch2018.workers.dev/?kind=home&w=1200&h=630", width: 1200, height: 630, alt: "PEG Markets" }] },
  twitter: { card: "summary_large_image", title: "PEG Markets — AI Market Intelligence", description: site.description, images: ["https://pegmarkets-og.backlinkbatch2018.workers.dev/?kind=home&w=1200&h=630"] },
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/favicon.ico" }], apple: "/apple-icon.png" },
  alternates: { canonical: site.url },
  robots: { index: true, follow: true },
  other: { "ory-verify": "orynth-240ef2bbfd8d4ef8b37dd876f900926d" },
};

export const viewport: Viewport = { themeColor: "#f5f1e8", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <ClerkProvider appearance={clerkAppearance}>{children}</ClerkProvider>
      </body>
    </html>
  );
}
