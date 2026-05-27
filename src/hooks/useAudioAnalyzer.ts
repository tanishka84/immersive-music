"use client";

import { useEffect, useRef, useState } from "react";

export default function useAudioAnalyzer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [dataArray, setDataArray] =
    useState<Uint8Array | null>(null);

  useEffect(() => {
    const audio = new Audio("/audio/song.mp3");

    audio.crossOrigin = "anonymous";
    audio.loop = true;

    audioRef.current = audio;

    const context = new AudioContext();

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

    setDataArray(data);

    const update = () => {
      analyser.getByteFrequencyData(data);

      requestAnimationFrame(update);
    };

    update();
  }, []);

  const play = async () => {
    await audioRef.current?.play();
  };

  return {
    dataArray,
    play,
  };
}