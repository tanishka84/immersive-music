"use client";

import { useState } from "react";

import { motion, AnimatePresence } from "framer-motion";

import {
  ChevronUp,
  ChevronDown,
  Music2,
} from "lucide-react";

import { usePlayerStore } from "@/store/usePlayerStore";

export default function QueuePanel() {
  const [open, setOpen] =
    useState(false);

  const {
    queue,
    currentTrack,
    setTrack,
  } = usePlayerStore();

  if (queue.length === 0) return null;

  return (
    <div
      className="
        fixed
        right-6
        bottom-28
        z-[90]
      "
    >
      {/* =========================
          TOGGLE BUTTON
      ========================== */}

      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() =>
          setOpen(!open)
        }
        className="
          mb-3
          ml-auto
          flex
          items-center
          gap-2
          px-4
          py-2
          rounded-full
          backdrop-blur-xl
          bg-white/[0.05]
          border
          border-white/10
          text-white
          shadow-lg
        "
      >
        <Music2 size={16} />

        <span className="text-sm">
          Queue ({queue.length})
        </span>

        {open ? (
          <ChevronDown size={16} />
        ) : (
          <ChevronUp size={16} />
        )}
      </motion.button>

      {/* =========================
          PANEL
      ========================== */}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{
              opacity: 0,
              y: 20,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 20,
              scale: 0.96,
            }}
            transition={{
              duration: 0.3,
            }}
            className="
              w-[320px]
              max-h-[420px]
              overflow-y-auto
              rounded-3xl
              backdrop-blur-2xl
              bg-black/40
              border
              border-white/10
              p-3
              shadow-[0_0_50px_rgba(0,0,0,0.4)]
            "
          >
            {/* Header */}

            <div
              className="
                px-3
                pb-3
                border-b
                border-white/10
                mb-3
              "
            >
              <p
                className="
                  text-xs
                  uppercase
                  tracking-[0.3em]
                  text-zinc-500
                "
              >
                Up Next
              </p>
            </div>

            {/* Tracks */}

            <div className="space-y-2">
              {queue.map((track) => {
                const active =
                  currentTrack?.id ===
                  track.id;

                return (
                  <motion.button
                    key={track.id}
                    whileHover={{
                      scale: 1.02,
                    }}
                    whileTap={{
                      scale: 0.98,
                    }}
                    onClick={() =>
                      setTrack(track)
                    }
                    className={`
                      w-full
                      text-left
                      p-4
                      rounded-2xl
                      transition-all
                      duration-300
                      border
                      ${
                        active
                          ? `
                            border-white/20
                            bg-white/[0.08]
                          `
                          : `
                            border-transparent
                            bg-white/[0.03]
                            hover:bg-white/[0.06]
                          `
                      }
                    `}
                  >
                    <div
                      className="
                        flex
                        items-center
                        justify-between
                      "
                    >
                      <div>
                        <h3
                          className={`
                            font-medium
                            ${
                              active
                                ? "text-white"
                                : "text-zinc-300"
                            }
                          `}
                        >
                          {track.title}
                        </h3>

                        <p
                          className="
                            text-sm
                            text-zinc-500
                            mt-1
                          "
                        >
                          {track.artist}
                        </p>
                      </div>

                      {active && (
                        <motion.div
                          animate={{
                            opacity: [
                              0.4,
                              1,
                              0.4,
                            ],
                          }}
                          transition={{
                            repeat:
                              Infinity,
                            duration: 1.5,
                          }}
                          className="
                            w-2
                            h-2
                            rounded-full
                            bg-white
                            shadow-[0_0_15px_white]
                          "
                        />
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}