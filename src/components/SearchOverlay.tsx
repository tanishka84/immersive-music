"use client";

import { useEffect, useMemo, useState } from "react";

import { motion, AnimatePresence } from "framer-motion";

import { albums } from "@/lib/albums";

import { usePlayerStore } from "@/store/usePlayerStore";

import Image from "next/image";

import { Search, X } from "lucide-react";

import { useRouter } from "next/navigation";

interface Props {
  open: boolean;
  setOpen: (value: boolean) => void;
}

export default function SearchOverlay({ open, setOpen }: Props) {
  const router = useRouter();

  const [query, setQuery] = useState("");

  const { setTrack, setQueue } = usePlayerStore();

  // =========================
  // KEYBOARD SHORTCUT
  // =========================

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const isCmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";

      if (isCmdK) {
        e.preventDefault();

        setOpen(!open);
      }

      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", down);

    return () => window.removeEventListener("keydown", down);
  }, [open, setOpen]);

  // =========================
  // FILTER RESULTS
  // =========================

  const results = useMemo(() => {
    if (!query.trim()) return [];

    const q = query.toLowerCase();

    return albums.filter(
      (album) =>
        album.title.toLowerCase().includes(q) ||
        album.artist.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <>
      {/* =========================
          OVERLAY
      ========================== */}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="
              fixed
              left-0
              right-0
              top-0
              pt-28
              md:pt-32
              bottom-0
              z-[120]
              bg-black/70
              backdrop-blur-2xl
              overflow-y-auto
            "
          >
            {/* Atmosphere */}
            <div
              className="
                absolute
                inset-0
                opacity-20
                pointer-events-none
              "
              style={{
                background:
                  "radial-gradient(circle at top, rgba(139,92,246,0.35), transparent 60%)",
              }}
            />

            {/* Close */}
            <button
              onClick={() => setOpen(false)}
              className=" absolute top-6 right-6 z-20 text-white/70 hover:text-white transition"
            >
              <X size={28} />
            </button>

            {/* Content */}
            <div
              className="
                relative
                z-10
                max-w-4xl
                mx-auto
                px-6
                py-32
              "
            >
              {/* Search Input */}
              <motion.div
                initial={{
                  opacity: 0,
                  y: 30,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                className="
                  flex
                  items-center
                  gap-4
                  border-b
                  border-white/10
                  pb-6
                "
              >
                <Search size={28} className="text-zinc-500" />

                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search immersive albums..."
                  className="
                    w-full
                    bg-transparent
                    text-4xl
                    md:text-6xl
                    font-black
                    outline-none
                    placeholder:text-zinc-700
                  "
                />
              </motion.div>

              {/* Results */}
              <div className="mt-12 space-y-6">
                {results.map((album, index) => (
                  <motion.div
                    key={album.id}
                    initial={{
                      opacity: 0,
                      y: 30,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      delay: index * 0.06,
                    }}
                    onClick={() => {
                      setQueue(album.tracks);

                      setTrack(album.tracks[0]);

                      router.push(`/albums/${album.id}`);

                      setOpen(false);

                      setQuery("");
                    }}
                    className="
                        group
                        flex
                        items-center
                        gap-6
                        p-5
                        rounded-3xl
                        border
                        border-white/10
                        bg-white/[0.03]
                        hover:bg-white/[0.06]
                        transition-all
                        cursor-pointer
                        backdrop-blur-xl
                      "
                  >
                    {/* Cover */}
                    <div
                      className="
                          relative
                          w-28
                          h-28
                          rounded-2xl
                          overflow-hidden
                          shrink-0
                        "
                    >
                      <Image
                        src={album.cover}
                        alt={album.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* Info */}
                    <div>
                      <p
                        className="
                            uppercase
                            tracking-[0.3em]
                            text-zinc-500
                            text-xs
                          "
                      >
                        {album.artist}
                      </p>

                      <h2
                        className="
                            text-3xl
                            font-bold
                            mt-2
                          "
                      >
                        {album.title}
                      </h2>

                      <p className="text-zinc-400 mt-2">{album.description}</p>
                    </div>
                  </motion.div>
                ))}

                {/* Empty */}
                {query.trim() && results.length === 0 && (
                  <div
                    className="
                        text-zinc-500
                        text-center
                        pt-16
                      "
                  >
                    No immersive results found.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
