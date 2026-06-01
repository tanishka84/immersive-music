"use client";

import { useEffect, useRef, useState } from "react";

export default function useAudioEngine() {
  const audioRef =
    useRef<HTMLAudioElement | null>(null);

  const contextRef =
    useRef<AudioContext | null>(null);

  const analyserRef =
    useRef<AnalyserNode | null>(null);

  const animationRef =
    useRef<number | null>(null);

  const [dataArray, setDataArray] =
    useState<Uint8Array | null>(null);

  const [audioLevel, setAudioLevel] =
    useState(0);

  const [muted, setMuted] =
    useState(true);

  const [isPlaying, setIsPlaying] =
    useState(false);

  useEffect(() => {
    const audio = new Audio("/audio/song.mp3");

    audio.loop = true;
    audio.volume = 0.6;
    audio.muted = true;

    audioRef.current = audio;

    const context = new AudioContext();

    contextRef.current = context;

    const analyser =
      context.createAnalyser();

    analyser.fftSize = 256;

    analyserRef.current = analyser;

    const src =
      context.createMediaElementSource(audio);

    src.connect(analyser);

    analyser.connect(context.destination);

    const bufferLength =
      analyser.frequencyBinCount;

    const data =
      new Uint8Array(bufferLength);

    const update = () => {
      analyser.getByteFrequencyData(data);

      // Prevent heavy allocations
      setDataArray(data.slice());

      // Master audio intensity
      const avg =
        data.reduce((a, b) => a + b, 0) /
        data.length;

      setAudioLevel(avg);

      animationRef.current =
        requestAnimationFrame(update);
    };

    update();

    audio
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch(() => {
        console.log("Autoplay blocked");
      });

    return () => {
      audio.pause();

      if (animationRef.current) {
        cancelAnimationFrame(
          animationRef.current,
        );
      }

      context.close();
    };
  }, []);

  const play = async () => {
    if (
      !audioRef.current ||
      !contextRef.current
    )
      return;

    if (
      contextRef.current.state ===
      "suspended"
    ) {
      await contextRef.current.resume();
    }

    await audioRef.current.play();

    setIsPlaying(true);
  };

  const pause = () => {
    if (!audioRef.current) return;

    audioRef.current.pause();

    setIsPlaying(false);
  };

  const toggleMute = async () => {
    if (
      !audioRef.current ||
      !contextRef.current
    )
      return;

    if (
      contextRef.current.state ===
      "suspended"
    ) {
      await contextRef.current.resume();
    }

    const nextMuted = !muted;

    audioRef.current.muted =
      nextMuted;

    if (audioRef.current.paused) {
      await audioRef.current.play();

      setIsPlaying(true);
    }

    setMuted(nextMuted);
  };

  const setTrack = async (
    src: string,
  ) => {
    if (
      !audioRef.current ||
      !contextRef.current
    )
      return;

    audioRef.current.src = src;

    if (
      contextRef.current.state ===
      "suspended"
    ) {
      await contextRef.current.resume();
    }

    await audioRef.current.play();

    setIsPlaying(true);
  };

  return {
    dataArray,
    audioLevel,
    muted,
    isPlaying,
    audioRef,

    toggleMute,
    play,
    pause,
    setTrack,
  };
}