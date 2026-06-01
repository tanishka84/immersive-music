"use client";

import { motion } from "framer-motion";

import CinematicBackground from "@/components/layout/CinematicBackground";

const pillars = [
  {
    title: "Realtime Audio Reactivity",
    desc: "Every environment responds dynamically to live audio frequencies, creating evolving cinematic worlds.",
  },
  {
    title: "Immersive Motion Systems",
    desc: "Transitions, interactions, and layouts are designed with cinematic timing and spatial depth.",
  },
  {
    title: "Atmospheric Rendering",
    desc: "Layered fog, particles, terrain systems, glows, and reactive lighting create living environments.",
  },
];

const technologies = [
  "Next.js",
  "TypeScript",
  "Framer Motion",
  "GSAP",
  "Three.js",
  "React Three Fiber",
  "Tailwind CSS",
  "Web Audio API",
];

export default function AboutPage() {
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
          relative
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
          About The Experience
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
          BUILT
          <br />
          FOR IMMERSION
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
            duration: 1,
            delay: 0.3,
          }}
          className="
            max-w-3xl
            mt-10
            text-zinc-400
            text-lg
            md:text-xl
            leading-relaxed
          "
        >
          Immersive transforms music into
          cinematic environments through
          realtime rendering, atmospheric
          motion systems, and audio-reactive
          visual storytelling.
        </motion.p>

        {/* STATS */}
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
            delay: 0.5,
            duration: 1,
          }}
          className="
            mt-20
            grid
            grid-cols-2
            md:grid-cols-4
            gap-10
          "
        >
          {[
            {
              value: "60FPS",
              label: "Realtime Rendering",
            },
            {
              value: "3D",
              label: "Reactive Environments",
            },
            {
              value: "WebGL",
              label: "GPU Accelerated",
            },
            {
              value: "Audio",
              label: "Frequency Driven",
            },
          ].map((item) => (
            <div key={item.label}>
              <h3
                className="
                  text-3xl
                  md:text-5xl
                  font-black
                "
              >
                {item.value}
              </h3>

              <p
                className="
                  text-zinc-500
                  mt-2
                  uppercase
                  tracking-[0.2em]
                  text-xs
                "
              >
                {item.label}
              </p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* PHILOSOPHY */}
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
          className="
            max-w-5xl
          "
        >
          <p
            className="
              uppercase
              tracking-[0.4em]
              text-zinc-500
              mb-8
            "
          >
            Design Philosophy
          </p>

          <h2
            className="
              text-5xl
              md:text-7xl
              font-black
              leading-tight
            "
          >
            Interfaces should feel
            emotional, cinematic,
            and alive.
          </h2>

          <p
            className="
              mt-12
              text-zinc-400
              text-xl
              leading-relaxed
              max-w-4xl
            "
          >
            Traditional music players are
            static. Immersive explores a
            future where albums become
            reactive worlds — blending
            motion, atmosphere, depth,
            sound, and interaction into
            a unified sensory experience.
          </p>
        </motion.div>
      </section>

      {/* CORE PILLARS */}
      <section
        className="
          min-h-screen
          px-6
          md:px-20
          py-32
        "
      >
        <div className="max-w-7xl mx-auto">
          <motion.p
            initial={{
              opacity: 0,
              y: 20,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: 0.8,
            }}
            className="
              uppercase
              tracking-[0.4em]
              text-zinc-500
              mb-8
            "
          >
            Experience Architecture
          </motion.p>

          <motion.h2
            initial={{
              opacity: 0,
              y: 40,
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
            className="
              text-5xl
              md:text-7xl
              font-black
              mb-20
              max-w-5xl
            "
          >
            Built like a cinematic engine.
          </motion.h2>

          <div
            className="
              grid
              md:grid-cols-3
              gap-8
            "
          >
            {pillars.map(
              (item, index) => (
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
                        text-lg
                        leading-relaxed
                      "
                    >
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* TECHNOLOGY */}
      <section
        className="
          min-h-screen
          flex
          items-center
          px-6
          md:px-20
          py-32
        "
      >
        <div className="max-w-7xl mx-auto w-full">
          <motion.p
            initial={{
              opacity: 0,
              y: 20,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: 0.8,
            }}
            className="
              uppercase
              tracking-[0.4em]
              text-zinc-500
              mb-8
            "
          >
            Technology Stack
          </motion.p>

          <motion.h2
            initial={{
              opacity: 0,
              y: 40,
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
            className="
              text-5xl
              md:text-7xl
              font-black
              mb-20
              max-w-5xl
            "
          >
            Modern tools powering
            immersive interaction.
          </motion.h2>

          <div
            className="
              grid
              grid-cols-2
              md:grid-cols-4
              gap-6
            "
          >
            {technologies.map((tech) => (
              <motion.div
                key={tech}
                initial={{
                  opacity: 0,
                  scale: 0.9,
                }}
                whileInView={{
                  opacity: 1,
                  scale: 1,
                }}
                viewport={{
                  once: true,
                }}
                whileHover={{
                  y: -6,
                }}
                transition={{
                  duration: 0.4,
                }}
                className="
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/[0.03]
                  backdrop-blur-xl
                  p-8
                  text-center
                  font-medium
                  text-lg
                "
              >
                {tech}
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </CinematicBackground>
  );
}