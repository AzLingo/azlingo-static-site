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
    icon: [{ url: "/images/brand/dark.png" }],
    apple: [{ url: "/images/brand/dark.png", sizes: "1024x1024", type: "image/png" }],
  },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: "AzLingo",
    images: [{ url: "/images/brand/studio.webp", width: 1440, height: 960 }],
    locale: "az_AZ",
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/brand/studio.webp"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
