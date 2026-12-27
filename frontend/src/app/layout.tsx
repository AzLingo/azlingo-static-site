import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://azlingo.ai"),
  applicationName: "AzLingo",
  authors: [{ name: "AzLingo Team", url: "https://azlingo.ai" }],
  keywords: [
    "Azərbaycan STT",
    "Azərbaycan TTS",
    "səsli AI",
    "AzLingo",
    "Azerbaijani speech AI",
    "voice agent",
    "on-premise AI",
  ],
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: "AzLingo",
    images: [{ url: "/og/azlingo-og.png", width: 1200, height: 630 }],
    locale: "az_AZ",
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og/azlingo-og.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0fa36d",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
