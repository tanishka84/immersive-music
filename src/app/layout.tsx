import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const space = localFont({
  src: "./fonts/space-grotesk-latin.woff2",
  weight: "300 700",
  variable: "--font-space",
  display: "swap",
});

const description = "Play music with sound-reactive visuals and add your own audio files.";

export const metadata: Metadata = {
  title: "Immersive — Music in motion",
  description,
  openGraph: { title: "Immersive — Music in motion", description, type: "website" },
  other: { "page-type": "software", "site-kind": "software" },
};

export const viewport: Viewport = { themeColor: "#140e16", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={space.variable} data-type="software" data-motion="">
      <body>{children}</body>
    </html>
  );
}
