"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

export default function useAudioAnalyzer(
  audio: HTMLAudioElement | null,
) {
  const [dataArray, setDataArray] =
    useState<Uint8Array | null>(null);

  const analyserRef =
    useRef<AnalyserNode | null>(null);

  const animationRef =
    useRef<number | null>(null);

  useEffect(() => {
    if (!audio) return;

    const context = new AudioContext();

    const analyser =
      context.createAnalyser();

    analyser.fftSize = 256;

    analyserRef.current = analyser;

    const source =
      context.createMediaElementSource(
        audio,
      );

    source.connect(analyser);

    analyser.connect(
      context.destination,
    );

    const bufferLength =
      analyser.frequencyBinCount;

    const array =
      new Uint8Array(bufferLength);

    const update = () => {
      analyser.getByteFrequencyData(
        array,
      );

      // Prevent reference issues
      setDataArray(array.slice());

      animationRef.current =
        requestAnimationFrame(update);
    };

    update();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(
          animationRef.current,
        );
      }

      source.disconnect();
      analyser.disconnect();

      context.close();
    };
  }, [audio]);

  return dataArray;
}