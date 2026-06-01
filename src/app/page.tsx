"use client";

import Hero from "@/components/Hero";
import AlbumsSection from "@/components/AlbumsSection";
import { useEffect, useState } from "react";
import Loader from "@/components/Loader";
import { usePlayerStore } from "@/store/usePlayerStore";

export default function Home() {
  const { dataArray, audioLevel } = usePlayerStore();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const { tracks, setTrack } = usePlayerStore();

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

          <Hero audioLevel={audioLevel} />

          <div className="h-32 bg-gradient-to-b from-black to-zinc-950" />

          <AlbumsSection />

          <footer className="py-20 text-center text-zinc-500">
            Crafted with immersive motion and modern web technologies.
          </footer>
        </main>
      )}
    </>
  );
}
