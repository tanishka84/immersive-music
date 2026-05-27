"use client";

import { useEffect, useRef, useState } from "react";

export default function useAudioAnalyzer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const contextRef = useRef<AudioContext | null>(null);

  const [dataArray, setDataArray] =
    useState<Uint8Array | null>(null);

  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const audio = new Audio("/audio/song.mp3");

    audio.loop = true;
    audio.volume = 0.5;
    audio.muted = true;

    audioRef.current = audio;

    const context = new AudioContext();

    contextRef.current = context;

    const src =
      context.createMediaElementSource(audio);

    const analyser = context.createAnalyser();

    analyser.fftSize = 256;

    src.connect(analyser);
    analyser.connect(context.destination);

    const bufferLength =
      analyser.frequencyBinCount;

    const data =
      new Uint8Array(bufferLength);

    const update = () => {
      analyser.getByteFrequencyData(data);

      setDataArray(new Uint8Array(data));

      requestAnimationFrame(update);
    };

    update();

    audio.play().catch(() => {
      console.log("Autoplay blocked");
    });

    return () => {
      audio.pause();
      context.close();
    };
  }, []);

  const toggleMute = async () => {
    if (!audioRef.current || !contextRef.current) return;

    // Resume audio context after user interaction
    if (contextRef.current.state === "suspended") {
      await contextRef.current.resume();
    }

    const nextMuted = !muted;

    audioRef.current.muted = nextMuted;

    // Ensure playback resumes
    if (audioRef.current.paused) {
      await audioRef.current.play();
    }

    setMuted(nextMuted);
  };

  return {
    dataArray,
    muted,
    toggleMute,
  };
}