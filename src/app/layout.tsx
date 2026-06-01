import type { Metadata } from "next";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { Space_Grotesk } from "next/font/google";
import GlobalPlayer from "@/components/GlobalPlayer";
import SearchOverlay from "@/components/SearchOverlay";
import Navbar from "@/components/Navbar";
import CustomCursor from "@/components/CustomCursor";
import QueuePanel from "@/components/QueuePanel";

const space = Space_Grotesk({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Immersive",
  description: "A cinematic interactive music experience",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={space.className} >
      <body className="min-h-full flex flex-col">
        <CustomCursor />
        <SmoothScroll />
        <Navbar />
        
        {/* Persistent Audio Engine */}
        <GlobalPlayer />
        <QueuePanel />
        
        {children}
        {/* Search Overlay */}
        <SearchOverlay />
      </body>
    </html>
  );
}
