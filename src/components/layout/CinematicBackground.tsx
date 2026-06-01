"use client";

import AuroraScene from "@/scenes/AuroraScene";
import ParticlesScene from "@/scenes/ParticlesScene";
import WaveTerrain from "@/scenes/WaveTerrain";

import { usePlayerStore } from "@/store/usePlayerStore";

interface Props {
  children: React.ReactNode;
}

export default function CinematicBackground({
  children,
}: Props) {
  const {
    currentTrack,
    dataArray,
  } = usePlayerStore();

  const audioLevel = dataArray
    ? dataArray.reduce(
        (a, b) => a + b,
        0,
      ) / dataArray.length
    : 0;

  const theme = currentTrack?.theme || {
    primary: "#8b5cf6",
    secondary: "#06b6d4",
    fog: "rgba(139,92,246,0.15)",
  };

  return (
    <main
      className="
        relative
        min-h-screen
        overflow-hidden
        bg-black
        text-white
      "
      style={{
        background: `
          radial-gradient(
            circle at top,
            ${theme.secondary}22,
            #000 60%
          )
        `,
      }}
    >
      {/* ENVIRONMENT */}

      <AuroraScene
        audioLevel={audioLevel}
      />

      <WaveTerrain
        audioLevel={audioLevel}
      />

      <ParticlesScene
        audioLevel={audioLevel}
        interactive
      />

      {/* COVER REFLECTION */}

      {currentTrack?.cover && (
        <div
          className="
            absolute
            inset-0
            opacity-[0.06]
            blur-3xl
            scale-110
            bg-cover
            bg-center
            pointer-events-none
          "
          style={{
            backgroundImage: `url(${currentTrack.cover})`,
          }}
        />
      )}

      {/* ATMOSPHERIC FOG */}

      <div
        className="
          absolute
          inset-0
          pointer-events-none
        "
        style={{
          background: `
            radial-gradient(
              circle at center,
              ${theme.fog},
              transparent 65%
            )
          `,
        }}
      />

      {/* FLOATING GLOWS */}

      <div
        className="
          absolute
          top-20
          left-20
          w-[350px]
          h-[350px]
          rounded-full
          blur-[140px]
          animate-pulse
          pointer-events-none
        "
        style={{
          background: theme.primary,
          opacity: 0.14,
        }}
      />

      <div
        className="
          absolute
          bottom-20
          right-20
          w-[300px]
          h-[300px]
          rounded-full
          blur-[140px]
          animate-pulse
          pointer-events-none
        "
        style={{
          background: theme.secondary,
          opacity: 0.14,
        }}
      />

      {/* FILM GRAIN */}

      <div
        className="
          absolute
          inset-0
          opacity-[0.03]
          mix-blend-soft-light
          pointer-events-none
        "
        style={{
          backgroundImage:
            "url('/textures/grain.png')",
        }}
      />

      {/* VIGNETTE */}

      <div
        className="
          absolute
          inset-0
          bg-[radial-gradient(circle,transparent_45%,rgba(0,0,0,0.82)_100%)]
          pointer-events-none
        "
      />

      {/* UI REFLECTION */}

      <div
        className="
          absolute
          inset-0
          bg-white/[0.02]
          backdrop-blur-[1px]
          pointer-events-none
        "
      />

      {/* CONTENT */}

      <div className="relative z-20">
        {children}
      </div>
    </main>
  );
}