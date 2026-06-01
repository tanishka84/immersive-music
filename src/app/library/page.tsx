"use client";

import { motion, useScroll, useTransform } from "framer-motion";

import AuroraScene from "@/scenes/AuroraScene";
import ParticlesScene from "@/scenes/ParticlesScene";
import WaveTerrain from "@/scenes/WaveTerrain";

import { usePlayerStore } from "@/store/usePlayerStore";
import { useExperienceStore } from "@/store/useExperienceStore";
import { albums } from "@/lib/albums";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

export default function LibraryPage() {
  const { scrollYProgress } = useScroll();

  const router = useRouter();

  const y = useTransform(scrollYProgress, [0, 1], [0, -120]);

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0.4]);

  const { setQueue, setTrack } = usePlayerStore();

  const { performanceMode } = useExperienceStore();

  const featuredAlbum = albums[0];

  const playAlbum = () => {
    setQueue(featuredAlbum.tracks);

    setTrack(featuredAlbum.tracks[0]);

    router.push(`/experience?album=${featuredAlbum.id}`);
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
    >
      {/* =====================================
          ENVIRONMENT
      ===================================== */}

      <AuroraScene />

      {!performanceMode && <WaveTerrain audioLevel={20} />}

      <ParticlesScene audioLevel={20} interactive={false} />

      {/* Global Atmospheric Fog */}
      <motion.div
        style={{
          opacity,
        }}
        className="
          absolute
          inset-0
          bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.14),transparent_60%)]
          pointer-events-none
        "
      />

      {/* Cinematic Overlay */}
      <div
        className="
          absolute
          inset-0
          bg-gradient-to-b
          from-black/10
          via-black/60
          to-black
          pointer-events-none
        "
      />

      {/* Floating Lights */}
      <motion.div
        animate={{
          y: [0, -30, 0],
          scale: [1, 1.05, 1],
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
          pointer-events-none
        "
      />

      <motion.div
        animate={{
          y: [0, 40, 0],
          scale: [1, 1.08, 1],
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
          pointer-events-none
        "
      />

      {/* =====================================
          HERO
      ===================================== */}

      <section
        className="
          relative
          z-20
          min-h-screen
          flex
          items-center
          justify-center
          px-6
          text-center
        "
      >
        <motion.div
          style={{
            y,
          }}
          className="max-w-6xl"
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
              mb-6
            "
          >
            Curated Audiovisual Worlds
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
            "
          >
            ATMOSPHERIC
            <br />
            ARCHIVES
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
              max-w-3xl
              mx-auto
              mt-8
              text-zinc-400
              text-lg
              md:text-xl
              leading-relaxed
            "
          >
            A cinematic music library where sound, motion, atmosphere, and
            realtime rendering merge into immersive emotional experiences.
          </motion.p>

          {/* Metrics */}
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
              mt-16
              flex
              flex-wrap
              items-center
              justify-center
              gap-6
            "
          >
            {["24 Albums", "132 Tracks", "Realtime Environments"].map(
              (item) => (
                <div
                  key={item}
                  className="
                  backdrop-blur-xl
                  bg-white/5
                  border
                  border-white/10
                  rounded-full
                  px-6
                  py-3
                  text-sm
                  uppercase
                  tracking-[0.3em]
                  text-zinc-300
                "
                >
                  {item}
                </div>
              ),
            )}
          </motion.div>
        </motion.div>

        {/* Scroll */}
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            delay: 1,
            duration: 1,
          }}
          className="
            absolute
            bottom-10
            text-zinc-500
            animate-bounce
          "
        >
          Scroll ↓
        </motion.div>
      </section>

      {/* =====================================
          FEATURED ALBUM
      ===================================== */}

      <section
        className="
          relative
          z-20
          px-6
          md:px-20
          pb-40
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
          transition={{
            duration: 1,
          }}
          viewport={{
            once: true,
            amount: 0.2,
          }}
          className="
            relative
            overflow-hidden
            rounded-[3rem]
            border
            border-white/10
            min-h-[700px]
            flex
            items-end
          "
        >
          {/* Background */}
          <Image
            src={featuredAlbum.cover}
            alt={featuredAlbum.title}
            fill
            className="
              object-cover
              scale-105
            "
          />

          {/* Overlay */}
          <div
            className="
              absolute
              inset-0
              bg-gradient-to-t
              from-black
              via-black/50
              to-transparent
            "
          />

          {/* Glow */}
          <div
            className="
              absolute
              inset-0
              bg-purple-500/10
            "
          />

          {/* Content */}
          <div
            className="
              relative
              z-10
              p-10
              md:p-20
              max-w-4xl
            "
          >
            <p
              className="
                uppercase
                tracking-[0.4em]
                text-zinc-400
                mb-6
              "
            >
              Featured Experience
            </p>

            <h2
              className="
                text-5xl
                md:text-8xl
                font-black
                leading-none
              "
            >
              {featuredAlbum.title}
            </h2>

            <p
              className="
                mt-6
                text-zinc-300
                text-xl
              "
            >
              {featuredAlbum.artist}
            </p>

            <p
              className="
                mt-8
                text-zinc-400
                max-w-2xl
                text-lg
                leading-relaxed
              "
            >
              Enter a reactive cinematic environment inspired by neon synthwave
              atmospheres, emotional lighting, and immersive audiovisual motion.
            </p>

            {/* Metadata */}
            <div
              className="
                flex
                flex-wrap
                gap-4
                mt-10
              "
            >
              {[
                "12 Tracks",
                "42 Minutes",
                "Reactive Terrain",
                "Spatial Atmosphere",
              ].map((item) => (
                <div
                  key={item}
                  className="
                    backdrop-blur-xl
                    bg-white/10
                    border
                    border-white/10
                    rounded-full
                    px-5
                    py-2
                    text-sm
                    uppercase
                    tracking-[0.2em]
                    text-zinc-200
                  "
                >
                  {item}
                </div>
              ))}
            </div>

            {/* Actions */}
            <div
              className="
                flex
                flex-wrap
                gap-4
                mt-12
              "
            >
              <button
                onClick={playAlbum}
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
                Play Experience
              </button>

              <Link
                href={`/experience?album=${featuredAlbum.id}`}
                className="
                  px-8
                  py-4
                  rounded-full
                  border
                  border-white/10
                  backdrop-blur-xl
                  bg-white/5
                  hover:bg-white/10
                  transition
                "
              >
                Enter World
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* =====================================
          IMMERSIVE GRID
      ===================================== */}

      <section
        className="
          relative
          z-20
          px-6
          md:px-20
          pb-40
        "
      >
        <div className="max-w-7xl mx-auto">
          <div
            className="
              flex
              items-end
              justify-between
              gap-6
              flex-wrap
              mb-20
            "
          >
            <div>
              <p
                className="
                  uppercase
                  tracking-[0.4em]
                  text-zinc-500
                  mb-4
                "
              >
                Collection
              </p>

              <h2
                className="
                  text-5xl
                  md:text-7xl
                  font-black
                "
              >
                Immersive Albums
              </h2>
            </div>

            <p
              className="
                max-w-xl
                text-zinc-400
                leading-relaxed
              "
            >
              Explore reactive music worlds crafted with cinematic motion,
              atmospheric lighting, and realtime environmental systems.
            </p>
          </div>

          <div
            className="
              grid
              md:grid-cols-2
              xl:grid-cols-3
              gap-8
            "
          >
            {albums.map((album, index) => (
              <motion.div
                key={album.id}
                initial={{
                  opacity: 0,
                  y: 50,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.8,
                  delay: index * 0.08,
                }}
                viewport={{
                  once: true,
                }}
                whileHover={{
                  y: -12,
                }}
                className="
                  group
                  relative
                "
              >
                <div
                  className="
                    relative
                    overflow-hidden
                    rounded-[2rem]
                    border
                    border-white/10
                    bg-white/[0.03]
                    backdrop-blur-xl
                  "
                >
                  {/* Image */}
                  <div
                    className="
                      relative
                      h-[500px]
                      overflow-hidden
                    "
                  >
                    <motion.div
                      whileHover={{
                        scale: 1.08,
                      }}
                      transition={{
                        duration: 0.7,
                      }}
                      className="
                        h-full
                        w-full
                      "
                    >
                      <Image
                        src={album.cover}
                        alt={album.title}
                        fill
                        className="
                          object-cover
                        "
                        sizes="
                          (max-width: 768px)
                          100vw,
                          33vw
                        "
                      />
                    </motion.div>

                    {/* Overlay */}
                    <div
                      className="
                        absolute
                        inset-0
                        bg-gradient-to-t
                        from-black
                        via-black/20
                        to-transparent
                      "
                    />

                    {/* Hover Glow */}
                    <div
                      className="
                        absolute
                        inset-0
                        bg-purple-500/10
                        opacity-0
                        group-hover:opacity-100
                        transition
                        duration-700
                      "
                    />
                  </div>

                  {/* Content */}
                  <div className="p-8">
                    <p
                      className="
                        uppercase
                        tracking-[0.3em]
                        text-zinc-500
                        text-xs
                        mb-4
                      "
                    >
                      {album.artist}
                    </p>

                    <h3
                      className="
                        text-4xl
                        font-black
                      "
                    >
                      {album.title}
                    </h3>

                    <div
                      className="
                        flex
                        flex-wrap
                        gap-3
                        mt-6
                      "
                    >
                      {["Reactive", "Cinematic", "Atmospheric"].map((tag) => (
                        <div
                          key={tag}
                          className="
                            px-4
                            py-2
                            rounded-full
                            bg-white/[0.04]
                            border
                            border-white/10
                            text-xs
                            uppercase
                            tracking-[0.2em]
                            text-zinc-300
                          "
                        >
                          {tag}
                        </div>
                      ))}
                    </div>

                    <div
                      className="
                        flex
                        items-center
                        justify-between
                        mt-8
                      "
                    >
                      <div>
                        <p
                          className="
                            text-zinc-500
                            text-sm
                          "
                        >
                          12 Tracks
                        </p>

                        <p
                          className="
                            text-zinc-400
                            text-sm
                            mt-1
                          "
                        >
                          42 mins
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setQueue(album.tracks);

                          setTrack(album.tracks[0]);
                        }}
                        className="
                          px-5
                          py-3
                          rounded-full
                          bg-white
                          text-black
                          font-medium
                          hover:scale-105
                          transition
                        "
                      >
                        Play
                      </button>
                                            <button
                        onClick={() => {
                          router.push(`/experience?album=${album.id}`);
                        }}
                        className="
                          px-5
                          py-3
                          rounded-full
                          bg-white
                          text-black
                          font-medium
                          hover:scale-105
                          transition
                        "
                      >
                        Enter
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================
          STORY STRIP
      ===================================== */}

      <section
        className="
          relative
          z-20
          py-40
          overflow-hidden
        "
      >
        <motion.div
          style={{
            x: useTransform(scrollYProgress, [0, 1], [0, -400]),
          }}
          className="
            whitespace-nowrap
            text-[18vw]
            leading-none
            font-black
            text-white/[0.03]
            uppercase
            pointer-events-none
          "
        >
          Sound • Emotion • Atmosphere • Memory •
        </motion.div>

        <div
          className="
            absolute
            inset-0
            flex
            items-center
            justify-center
            px-6
            text-center
          "
        >
          <div className="max-w-4xl">
            <p
              className="
                uppercase
                tracking-[0.4em]
                text-zinc-500
                mb-8
              "
            >
              Realtime Environment System
            </p>

            <h2
              className="
                text-5xl
                md:text-7xl
                font-black
                leading-tight
              "
            >
              Every track shapes the world around it.
            </h2>

            <p
              className="
                mt-8
                text-zinc-400
                text-xl
                leading-relaxed
              "
            >
              Audio-reactive rendering, cinematic lighting, immersive motion,
              and realtime atmosphere systems blend into a living audiovisual
              experience.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================
          CINEMATIC ENDING
      ===================================== */}

      <section
        className="
          relative
          z-20
          min-h-[80vh]
          flex
          items-center
          justify-center
          text-center
          px-6
          overflow-hidden
        "
      >
        <div
          className="
            absolute
            inset-0
            bg-gradient-to-b
            from-transparent
            via-purple-500/5
            to-black
          "
        />

        <motion.div
          initial={{
            opacity: 0,
            y: 60,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 1,
          }}
          viewport={{
            once: true,
          }}
          className="relative z-10"
        >
          <p
            className="
              uppercase
              tracking-[0.5em]
              text-zinc-500
              mb-8
            "
          >
            Immersive
          </p>

          <h2
            className="
              text-5xl
              md:text-8xl
              font-black
              leading-tight
              max-w-5xl
            "
          >
            Music was never meant
            <br />
            to be static.
          </h2>

          <p
            className="
              mt-10
              text-zinc-400
              text-lg
              max-w-2xl
              mx-auto
              leading-relaxed
            "
          >
            Experience cinematic sound environments designed for emotion,
            immersion, and realtime interaction.
          </p>

          <Link
            href="/experience"
            className="
              inline-flex
              mt-12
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
            Enter Experience
          </Link>
        </motion.div>
      </section>
    </main>
  );
}
