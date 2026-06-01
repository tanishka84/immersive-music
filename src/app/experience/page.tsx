"use client";

import AuroraScene from "@/scenes/AuroraScene";
import { albums } from "@/lib/albums";
import ParticlesScene from "@/scenes/ParticlesScene";
import WaveTerrain from "@/scenes/WaveTerrain";
import { usePlayerStore } from "@/store/usePlayerStore";
import { motion } from "framer-motion";
import { useEffect } from "react";
import { useExperienceStore } from "@/store/useExperienceStore";

export default function ExperiencePage() {
  const { currentTrack, dataArray, setQueue, setTrack } = usePlayerStore();

  useEffect(() => {
    if (currentTrack) return;

    const defaultAlbum = albums[0];

    setQueue(defaultAlbum.tracks);

    setTrack(defaultAlbum.tracks[0]);
  }, [currentTrack, setQueue, setTrack]);

  // Global environmental intensity
  const audioLevel = dataArray
    ? dataArray.reduce((a, b) => a + b, 0) / dataArray.length
    : 0;

  const theme = currentTrack?.theme || {
    primary: "#8b5cf6",
    secondary: "#06b6d4",
    fog: "rgba(139,92,246,0.18)",
  };

  const { performanceMode } =
  useExperienceStore();

  return (
      <main
        className="
          relative
          min-h-screen
          overflow-hidden
          text-white
          transition-all
          duration-1000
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
        {/* =========================
            ENVIRONMENT LAYERS
        ========================== */}

        {/* Aurora */}
        <AuroraScene audioLevel={audioLevel} />

        {/* Terrain */}
        {!performanceMode && (
          <WaveTerrain  audioLevel={audioLevel} />
        )}

        {/* Particles */}
        {!performanceMode && (
          <ParticlesScene  audioLevel={audioLevel} interactive />
        )}

        {/* =========================
            TRACK COVER REFLECTION
        ========================== */}

        {currentTrack?.cover && (
          <div
            className="
              absolute
              inset-0
              opacity-[0.08]
              bg-cover
              bg-center
              scale-110
              blur-3xl
              pointer-events-none
              z-[5]
              transition-all
              duration-1000
            "
            style={{
              backgroundImage: `url(${currentTrack.cover})`,
            }}
          />
        )}

        {/* =========================
            ATMOSPHERIC FOG
        ========================== */}

        <div
          className="
            absolute
            inset-0
            z-10
            pointer-events-none
            transition-all
            duration-1000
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

        {/* =========================
            FLOATING LIGHTS
        ========================== */}

        <div
          className="
            absolute
            top-20
            left-20
            w-[220px]
            h-[220px]
            md:w-[400px]
            md:h-[400px]
            blur-[80px]
            md:blur-[140px]
            rounded-full
            z-10
            animate-pulse
            transition-all
            duration-1000
            pointer-events-none
          "
          style={{
            background: theme.primary,
            opacity: 0.12 + audioLevel * 0.0006,
            transform: `scale(${1 + audioLevel * 0.0008})`,
          }}
        />

        <div
          className="
            absolute
            bottom-20
            right-20
            w-[180px]
            h-[180px]
            md:w-[300px]
            md:h-[300px]
            blur-[80px]
            md:blur-[140px]
            rounded-full
            z-10
            animate-pulse
            transition-all
            duration-1000
            pointer-events-none
          "
          style={{
            background: theme.secondary,
            opacity: 0.12 + audioLevel * 0.0005,
            transform: `scale(${1 + audioLevel * 0.0007})`,
          }}
        />

        {/* =========================
            CINEMATIC OVERLAYS
        ========================== */}

        {/* Film Grain */}
        <div
          className="
            absolute
            inset-0
            opacity-[0.03]
            mix-blend-soft-light
            pointer-events-none
            z-20
          "
          style={{
            backgroundImage: "url('/textures/grain.png')",
          }}
        />

        {/* Vignette */}
        <div
          className="
            absolute
            inset-0
            bg-[radial-gradient(circle,transparent_45%,rgba(0,0,0,0.75)_100%)]
            pointer-events-none
            z-20
          "
        />

        {/* Lens Reflection */}
        <div
          className="
            absolute
            inset-0
            bg-white/[0.02]
            backdrop-blur-[1px]
            pointer-events-none
            z-20
          "
        />

        {/* =========================
            EMPTY STATE
        ========================== */}

        {!currentTrack && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            className="
              absolute
              inset-0
              z-30
              flex
              items-center
              justify-center
              pointer-events-none
            "
          >
            <p
              className="
                uppercase
                tracking-[0.5em]
                text-zinc-500
                text-sm
                md:text-base
              "
            >
              Select an album to begin
            </p>
          </motion.div>
        )}

        {/* =========================
            MAIN CONTENT
        ========================== */}

        <div
          className="
            relative
            z-30
            min-h-screen
            flex
            flex-col
            items-center
            justify-center
            px-6
            text-center
          "
        >
          {/* Label */}
          <motion.p
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 1,
            }}
            className="
              uppercase
              tracking-[0.5em]
              text-zinc-400
              mb-8
            "
          >
            Immersive Experience
          </motion.p>

          {/* Title */}
          <motion.h1
            initial={{
              opacity: 0,
              y: 80,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 1.2,
            }}
            className="
              text-6xl
              md:text-[10rem]
              font-black
              leading-none
              max-w-6xl
              drop-shadow-[0_0_40px_rgba(255,255,255,0.15)]
            "
          >
            {currentTrack?.title || "NEON"}
          </motion.h1>

          {/* Artist */}
          <motion.p
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            transition={{
              delay: 0.5,
              duration: 1,
            }}
            className="
              mt-8
              text-lg
              md:text-xl
              text-zinc-300
            "
          >
            {currentTrack?.artist || "Synthetic Waves"}
          </motion.p>
        </div>
      </main>
  );
}
