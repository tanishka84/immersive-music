"use client";

import Link from "next/link";

import { motion } from "framer-motion";

import AuroraScene from "@/scenes/AuroraScene";
import ParticlesScene from "@/scenes/ParticlesScene";
import WaveTerrain from "@/scenes/WaveTerrain";

export default function NotFoundPage() {
  return (
    <main
      className="
        relative
        min-h-screen
        overflow-hidden
        bg-black
        text-white
        flex
        items-center
        justify-center
      "
    >
      {/* =====================================
          ENVIRONMENT
      ===================================== */}

      <AuroraScene />

      <WaveTerrain audioLevel={20} />

      <ParticlesScene
        audioLevel={15}
        interactive={false}
      />

      {/* =====================================
          ATMOSPHERE
      ===================================== */}

      {/* Gradient Fog */}
      <div
        className="
          absolute
          inset-0
          bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.18),transparent_60%)]
        "
      />

      {/* Floating Glow */}
      <motion.div
        animate={{
          y: [0, -30, 0],
          scale: [1, 1.08, 1],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute
          top-20
          left-20
          w-[300px]
          h-[300px]
          bg-purple-500/20
          blur-[140px]
          rounded-full
        "
      />

      <motion.div
        animate={{
          y: [0, 40, 0],
          scale: [1, 1.06, 1],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute
          bottom-20
          right-20
          w-[260px]
          h-[260px]
          bg-cyan-500/20
          blur-[140px]
          rounded-full
        "
      />

      {/* Vignette */}
      <div
        className="
          absolute
          inset-0
          bg-[radial-gradient(circle,transparent_40%,rgba(0,0,0,0.85)_100%)]
        "
      />

      {/* =====================================
          CONTENT
      ===================================== */}

      <div
        className="
          relative
          z-20
          text-center
          px-6
          max-w-5xl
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
            text-zinc-500
            mb-8
          "
        >
          Signal Lost
        </motion.p>

        {/* 404 */}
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
            text-[8rem]
            md:text-[14rem]
            font-black
            leading-none
            tracking-tight
            bg-gradient-to-b
            from-white
            to-zinc-500
            text-transparent
            bg-clip-text
          "
        >
          404
        </motion.h1>

        {/* Title */}
        <motion.h2
          initial={{
            opacity: 0,
            y: 40,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.2,
            duration: 1,
          }}
          className="
            mt-6
            text-4xl
            md:text-6xl
            font-black
            leading-tight
          "
        >
          This atmosphere
          <br />
          no longer exists.
        </motion.h2>

        {/* Description */}
        <motion.p
          initial={{
            opacity: 0,
            y: 30,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.4,
            duration: 1,
          }}
          className="
            mt-8
            text-zinc-400
            text-lg
            md:text-xl
            max-w-2xl
            mx-auto
            leading-relaxed
          "
        >
          The immersive environment you are
          searching for may have been removed,
          disconnected, or never existed in this
          timeline.
        </motion.p>

        {/* Actions */}
        <motion.div
          initial={{
            opacity: 0,
            y: 30,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.6,
            duration: 1,
          }}
          className="
            mt-14
            flex
            flex-wrap
            items-center
            justify-center
            gap-4
          "
        >
          <Link
            href="/"
            className="
              px-8
              py-4
              rounded-full
              bg-white
              text-black
              font-semibold
              hover:scale-105
              transition
            "
          >
            Return Home
          </Link>

          <Link
            href="/library"
            className="
              px-8
              py-4
              rounded-full
              border
              border-white/10
              bg-white/5
              backdrop-blur-xl
              hover:bg-white/10
              transition
            "
          >
            Explore Library
          </Link>
        </motion.div>
      </div>

      {/* =====================================
          BACKGROUND TEXT
      ===================================== */}

      <div
        className="
          absolute
          inset-0
          flex
          items-center
          justify-center
          pointer-events-none
          overflow-hidden
        "
      >
        <h1
          className="
            text-[30vw]
            font-black
            text-white/[0.02]
            leading-none
          "
        >
          LOST
        </h1>
      </div>
    </main>
  );
}