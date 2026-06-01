"use client";

import { motion } from "framer-motion";
import Image from "next/image";

import { albums } from "@/lib/albums";
import { usePlayerStore } from "@/store/usePlayerStore";

interface Props {
  params: {
    id: string;
  };
}

export default function AlbumPage({ params }: Props) {
  const album = albums.find((a) => a.id.toString() === params.id);

  const { setTrack, setQueue } = usePlayerStore();

  if (!album) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        Album not found
      </main>
    );
  }

  const playAlbum = () => {
    setQueue(album.tracks);

    setTrack(album.tracks[0]);
  };

  const { currentTrack } = usePlayerStore();

  return (
    <main
      className="
        relative
        min-h-screen
        overflow-hidden
        text-white
      "
      style={{
        background: `
          radial-gradient(
            circle at top,
            ${album.theme.secondary}55,
            #000 65%
          )
        `,
      }}
    >
      {/* Background Cover Glow */}
      <div
        className="
          absolute
          inset-0
          opacity-20
          blur-3xl
          scale-110
        "
      >
        <Image
          src={album.cover}
          alt={album.title}
          fill
          className="object-cover"
        />
      </div>

      {/* Fog Overlay */}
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
              ${album.theme.fog},
              transparent 70%
            )
          `,
        }}
      />

      {/* Main Content */}
      <div
        className="
          relative
          z-10
          max-w-7xl
          mx-auto
          px-6
          py-24
          grid
          lg:grid-cols-2
          gap-16
          items-center
        "
      >
        {/* Left Side */}
        <motion.div
          initial={{
            opacity: 0,
            y: 60,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 1,
          }}
        >
          <div
            className="
              relative
              w-full
              aspect-square
              overflow-hidden
              rounded-[2rem]
              border
              border-white/10
              shadow-2xl
            "
          >
            <Image
              src={album.cover}
              alt={album.title}
              fill
              className="object-cover"
            />
          </div>
        </motion.div>

        {/* Right Side */}
        <motion.div
          initial={{
            opacity: 0,
            y: 80,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.2,
            duration: 1,
          }}
        >
          <p
            className="
              uppercase
              tracking-[0.4em]
              text-zinc-400
              text-sm
            "
          >
            Immersive Album
          </p>

          <h1
            className="
              text-6xl
              md:text-8xl
              font-black
              leading-none
              mt-6
            "
          >
            {album.title}
          </h1>

          <p
            className="
              mt-6
              text-xl
              text-zinc-300
            "
          >
            {album.artist}
          </p>

          <p
            className="
              mt-8
              text-zinc-400
              leading-relaxed
              max-w-xl
            "
          >
            {album.description}
          </p>

          {/* Play Button */}
          <motion.button
            whileHover={{
              scale: 1.05,
            }}
            whileTap={{
              scale: 0.98,
            }}
            onClick={playAlbum}
            className="
              mt-10
              px-8
              py-4
              rounded-full
              font-semibold
              text-black
              transition-all
              duration-500
            "
            style={{
              background: album.theme.primary,
            }}
          >
            Play Album
          </motion.button>

          {/* Track List */}
          <div className="mt-14 space-y-4">
            {album.tracks.map((track, index) => (
              <motion.div
                key={track.id}
                initial={{
                  opacity: 0,
                  x: 40,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                transition={{
                  delay: 0.3 + index * 0.08,
                }}
                onClick={() => {
                  setQueue(album.tracks);

                  setTrack(track);
                }}
                className={`
                  flex
                  items-center
                  justify-between
                  p-5
                  rounded-2xl
                  border
                  transition
                  cursor-pointer
                  backdrop-blur-md
                  
                  ${
                    currentTrack?.id === track.id
                      ? "border-white/30 bg-white/[0.08]"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                  }
                  `}
              >
                <div>
                  <p className="text-sm text-zinc-500">0{index + 1}</p>

                  <h3 className="text-lg font-medium mt-1">{track.title}</h3>
                </div>

                <p className="text-zinc-400">{track.duration}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </main>
  );
}
