import type { Metadata } from "next";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { Space_Grotesk } from "next/font/google";
import GlobalPlayer from "@/components/GlobalPlayer";
import Navbar from "@/components/Navbar";
import CustomCursor from "@/components/CustomCursor";
import QueuePanel from "@/components/QueuePanel";
import PlayerProvider from "@/components/PlayerProvider";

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
        
        <GlobalPlayer />
        <QueuePanel />
        <PlayerProvider />
        
        {children}

      </body>
    </html>
  );
}
