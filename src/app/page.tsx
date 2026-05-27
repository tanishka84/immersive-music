"use client";

import Hero from "@/components/Hero";
import AlbumsSection from "@/components/AlbumsSection";
import Visualizer from "@/components/Visualizer";
import useAudioAnalyzer from "@/hooks/useAudioAnalyzer";

export default function Home() {
  const { dataArray, play } =
    useAudioAnalyzer();
  const audioLevel =
  dataArray
    ? dataArray.reduce((a, b) => a + b, 0) /
      dataArray.length
    : 0;

  return (
    <main className="bg-black text-white">

      <button
        onClick={play}
        className="fixed top-6 right-6 z-50 bg-white text-black px-6 py-3 rounded-full font-semibold"
      >
        Play Experience
      </button>

      <Hero audioLevel={audioLevel}/>

      <div className="h-32 bg-gradient-to-b from-black to-zinc-950" />

      <AlbumsSection />

      <Visualizer dataArray={dataArray} />

    </main>
  );
}