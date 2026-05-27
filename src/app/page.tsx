"use client";

import Hero from "@/components/Hero";
import AlbumsSection from "@/components/AlbumsSection";
import Visualizer from "@/components/Visualizer";
import useAudioAnalyzer from "@/hooks/useAudioAnalyzer";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Loader from "@/components/Loader";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";

export default function Home() {
  const { dataArray, muted, toggleMute } = useAudioAnalyzer();

  const audioLevel = dataArray
    ? dataArray.reduce((a, b) => a + b, 0) / dataArray.length
    : 0;

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Loader isLoading={loading} />

      {!loading && (
        <main className="bg-black text-white">
          <CustomCursor />

          <Navbar />

          <motion.button
            onClick={toggleMute}
            whileHover={{
              scale: 1.08,
            }}
            whileTap={{
              scale: 0.96,
            }}
            className="fixed bottom-6 right-6 md:top-6 md:bottom-auto z-50 text-white px-6 py-3 rounded-full font-semibold"
          >
            {muted ? "Unmute" : "Mute"}
          </motion.button>

          <Hero audioLevel={audioLevel} />

          <div className="h-32 bg-gradient-to-b from-black to-zinc-950" />

          <AlbumsSection />

          <Visualizer dataArray={dataArray} />

          <footer className="py-20 text-center text-zinc-500">
            Crafted with immersive motion and modern web technologies.
          </footer>
        </main>
      )}
    </>
  );
}
