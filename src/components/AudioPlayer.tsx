"use client";

import { useEffect, useRef } from "react";
import { usePlayerStore } from "@/store/usePlayerStore";

export default function AudioPlayer() {
  const audioRef =
    useRef<HTMLAudioElement | null>(null);

  const {
    currentTrack,
    isPlaying,
    nextTrack,
  } = usePlayerStore();

  useEffect(() => {
    if (!audioRef.current) return;

    if (currentTrack) {
      audioRef.current.src =
        currentTrack.audio;
    }

    if (isPlaying) {
      audioRef.current.play();
    } else {
      audioRef.current.pause();
    }
  }, [currentTrack, isPlaying]);

  return (
    <audio
      ref={audioRef}
      onEnded={nextTrack}
    />
  );
}