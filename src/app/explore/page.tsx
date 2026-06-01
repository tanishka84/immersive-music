"use client";

import { motion } from "framer-motion";

import CinematicBackground from "@/components/layout/CinematicBackground";

export default function ExplorePage() {
  return (
    <CinematicBackground>
      {/* HERO */}
      <section
        className="
          min-h-screen
          flex
          flex-col
          items-center
          justify-center
          text-center
          px-6
        "
      >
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
          Explore Sound Universes
        </motion.p>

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
            tracking-tight
            max-w-6xl
          "
        >
          MUSIC
          <br />
          WORLDS
        </motion.h1>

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
            delay: 0.3,
            duration: 1,
          }}
          className="
            max-w-2xl
            mt-10
            text-zinc-400
            text-lg
            md:text-xl
            leading-relaxed
          "
        >
          Discover cinematic albums,
          reactive visual systems,
          immersive atmospheres,
          and futuristic audio
          storytelling experiences.
        </motion.p>
      </section>

      {/* STORY SECTION */}

      <section
        className="
          min-h-screen
          flex
          items-center
          px-6
          md:px-20
        "
      >
        <motion.div
          initial={{
            opacity: 0,
            y: 80,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
          transition={{
            duration: 1,
          }}
          className="max-w-4xl"
        >
          <p
            className="
              uppercase
              tracking-[0.4em]
              text-zinc-500
              mb-6
            "
          >
            Cinematic Audio Engine
          </p>

          <h2
            className="
              text-5xl
              md:text-7xl
              font-black
              leading-tight
            "
          >
            Every album becomes
            an interactive world.
          </h2>

          <p
            className="
              mt-10
              text-zinc-400
              text-xl
              leading-relaxed
              max-w-3xl
            "
          >
            Built with realtime motion,
            layered atmospheres,
            immersive transitions,
            and audio-reactive visuals
            designed to feel alive.
          </p>
        </motion.div>
      </section>

      {/* FEATURE GRID */}

      <section
        className="
          min-h-screen
          px-6
          md:px-20
          py-32
        "
      >
        <div className="max-w-7xl mx-auto">
          <div
            className="
              grid
              md:grid-cols-3
              gap-8
            "
          >
            {[
              {
                title: "Reactive Visuals",
                desc: "Realtime particles, shaders, terrain systems, and cinematic environmental rendering.",
              },
              {
                title: "Spatial Motion",
                desc: "Layered depth, smooth transitions, immersive camera motion, and dynamic interactions.",
              },
              {
                title: "Atmospheric Audio",
                desc: "Music-driven environments synchronized with cinematic lighting and motion systems.",
              },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{
                  opacity: 0,
                  y: 60,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  delay: index * 0.12,
                  duration: 0.8,
                }}
                whileHover={{
                  y: -10,
                }}
                className="
                  relative
                  overflow-hidden
                  rounded-[2rem]
                  border
                  border-white/10
                  bg-white/[0.03]
                  backdrop-blur-xl
                  p-10
                "
              >
                <div
                  className="
                    absolute
                    inset-0
                    bg-gradient-to-br
                    from-purple-500/10
                    to-transparent
                    opacity-0
                    hover:opacity-100
                    transition
                    duration-500
                  "
                />

                <div className="relative z-10">
                  <h3
                    className="
                      text-3xl
                      font-bold
                      mb-6
                    "
                  >
                    {item.title}
                  </h3>

                  <p
                    className="
                      text-zinc-400
                      leading-relaxed
                      text-lg
                    "
                  >
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </CinematicBackground>
  );
}