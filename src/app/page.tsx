"use client";

import Hero from "@/components/Hero";
import AlbumsSection from "@/components/AlbumsSection";
// import Visualizer from "@/components/Visualizer";
import useAudioAnalyzer from "@/hooks/useAudioAnalyzer";
import { useEffect, useState } from "react";
import Loader from "@/components/Loader";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import PlayerDock from "@/components/PlayerDock";
import AudioPlayer from "@/components/AudioPlayer";
import { usePlayerStore } from "@/store/usePlayerStore";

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

  const { tracks, setTrack } =
  usePlayerStore();

  useEffect(() => {
  if (tracks.length > 0) {
    setTrack(tracks[0]);
  }
}, []);

  return (
    <>
      <Loader isLoading={loading} />

      {!loading && (
        <main className="bg-black text-white">
          <CustomCursor />

          <Navbar />

          <Hero audioLevel={audioLevel} />

          <div className="h-32 bg-gradient-to-b from-black to-zinc-950" />

          <AlbumsSection />

          {/* <Visualizer dataArray={dataArray} /> */}

          <AudioPlayer />
          
          <PlayerDock />

          <footer className="py-20 text-center text-zinc-500">
            Crafted with immersive motion and modern web technologies.
          </footer>
        </main>
      )}
    </>
  );
}
