"use client";

import Image from "next/image";
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react";

import { motion } from "framer-motion";

import { usePlayerStore } from "@/store/usePlayerStore";

export default function PlayerDock() {
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    nextTrack,
    prevTrack,
  } = usePlayerStore();

  if (!currentTrack) return null;

  return (
    <motion.div
      initial={{
        y: 100,
        opacity: 0,
      }}
      animate={{
        y: 0,
        opacity: 1,
      }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[95%] md:w-[700px]"
    >
      <div className="backdrop-blur-2xl bg-white/10 border border-white/10 rounded-3xl p-4 flex items-center justify-between shadow-2xl">

        {/* Track Info */}
        <div className="flex items-center gap-4">

          <div className="relative w-14 h-14 rounded-2xl overflow-hidden">
            <Image
              src={currentTrack.cover}
              alt={currentTrack.title}
              fill
              className="object-cover"
            />
          </div>

          <div>
            <h3 className="font-bold">
              {currentTrack.title}
            </h3>

            <p className="text-sm text-zinc-400">
              {currentTrack.artist}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4">

          <button
            onClick={prevTrack}
            className="hover:scale-110 transition"
          >
            <SkipBack />
          </button>

          <button
            onClick={togglePlay}
            className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition"
          >
            {isPlaying ? (
              <Pause />
            ) : (
              <Play />
            )}
          </button>

          <button
            onClick={nextTrack}
            className="hover:scale-110 transition"
          >
            <SkipForward />
          </button>

        </div>
      </div>
    </motion.div>
  );
}