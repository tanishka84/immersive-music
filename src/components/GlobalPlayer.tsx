"use client";

import { useEffect, useRef, useState } from "react";

import Image from "next/image";

import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
  Music2,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import { usePlayerStore } from "@/store/usePlayerStore";

import useAudioAnalyzer from "@/hooks/useAudioAnalyzer";

export default function GlobalPlayer() {
  const audioRef =
    useRef<HTMLAudioElement | null>(null);

  const {
    currentTrack,
    isPlaying,
    queue,

    togglePlay,
    nextTrack,
    prevTrack,
    setTrack,

    setDataArray,
    setAudioLevel,
  } = usePlayerStore();

  // =========================
  // EXPANDED PLAYER STATE
  // =========================

  const [expanded, setExpanded] =
    useState(false);

  // =========================
  // REALTIME AUDIO ANALYSIS
  // =========================

  const dataArray =
    useAudioAnalyzer(
      audioRef.current,
    );

  // =========================
  // PROGRESS STATE
  // =========================

  const [currentTime, setCurrentTime] =
    useState(0);

  const [duration, setDuration] =
    useState(0);

  // =========================
  // LOAD TRACK
  // =========================

  useEffect(() => {
    if (
      !audioRef.current ||
      !currentTrack
    )
      return;

    audioRef.current.src =
      currentTrack.audio;

    if (isPlaying) {
      audioRef.current
        .play()
        .catch(() => {});
    }
  }, [currentTrack, isPlaying]);

  // =========================
  // PLAY / PAUSE
  // =========================

  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current
        .play()
        .catch(() => {});
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  // =========================
  // STORE FFT DATA
  // =========================

  useEffect(() => {
    if (!dataArray) return;

    setDataArray(dataArray);

    const avg =
      dataArray.reduce(
        (a, b) => a + b,
        0,
      ) / dataArray.length;

    setAudioLevel(avg);
  }, [
    dataArray,
    setDataArray,
    setAudioLevel,
  ]);

  // =========================
  // TRACK PROGRESS
  // =========================

  useEffect(() => {
    const audio =
      audioRef.current;

    if (!audio) return;

    const updateTime = () => {
      setCurrentTime(
        audio.currentTime,
      );

      setDuration(
        audio.duration || 0,
      );
    };

    audio.addEventListener(
      "timeupdate",
      updateTime,
    );

    audio.addEventListener(
      "loadedmetadata",
      updateTime,
    );

    return () => {
      audio.removeEventListener(
        "timeupdate",
        updateTime,
      );

      audio.removeEventListener(
        "loadedmetadata",
        updateTime,
      );
    };
  }, []);

  // =========================
  // SEEK FUNCTION
  // =========================

  const handleSeek = (
    value: number,
  ) => {
    if (!audioRef.current) return;

    audioRef.current.currentTime =
      value;

    setCurrentTime(value);
  };

  // =========================
  // FORMAT TIME
  // =========================

  const formatTime = (
    time: number,
  ) => {
    if (!isFinite(time))
      return "0:00";

    const minutes = Math.floor(
      time / 60,
    );

    const seconds = Math.floor(
      time % 60,
    );

    return `${minutes}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  const progress =
    duration > 0
      ? (currentTime / duration) * 100
      : 0;

  // =========================
  // EMPTY STATE
  // =========================

  if (!currentTrack) return null;

  return (
    <>
      <audio
        ref={audioRef}
        onEnded={nextTrack}
        preload="auto"
      />

      {/* =========================
          EXPANDED PLAYER
      ========================== */}

      <AnimatePresence>
        {expanded && (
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
            transition={{
              duration: 0.4,
            }}
            className="
              fixed
              inset-0
              z-[200]
              overflow-hidden
              bg-black
            "
          >
            {/* BACKGROUND */}
            <div
              className="
                absolute
                inset-0
                blur-3xl
                scale-110
                opacity-30
              "
              style={{
                background: `
                  radial-gradient(
                    circle at center,
                    ${currentTrack.theme.primary},
                    #000 70%
                  )
                `,
              }}
            />

            {/* COVER BACKDROP */}
            <div
              className="
                absolute
                inset-0
                opacity-10
              "
            >
              <Image
                src={
                  currentTrack.cover
                }
                alt={
                  currentTrack.title
                }
                fill
                className="
                  object-cover
                  blur-2xl
                  scale-110
                "
              />
            </div>

            {/* CLOSE BUTTON */}
            <button
              onClick={() =>
                setExpanded(false)
              }
              className="
                absolute
                top-6
                right-6
                z-50
                w-12
                h-12
                rounded-full
                bg-white/10
                border
                border-white/10
                flex
                items-center
                justify-center
                text-white
                hover:bg-white/20
                transition
              "
            >
              <X size={22} />
            </button>

            {/* CONTENT */}
            <div
              className="
                relative
                z-20
                h-full
                grid
                lg:grid-cols-[1fr_420px]
              "
            >
              {/* LEFT SIDE */}
              <div
                className="
                  flex
                  flex-col
                  items-center
                  justify-center
                  px-6
                  py-20
                "
              >
                {/* ALBUM */}
                <motion.div
                  animate={{
                    y: [0, -10, 0],
                    scale: [
                      1,
                      1.02,
                      1,
                    ],
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="
                    relative
                    w-72
                    h-72
                    md:w-[420px]
                    md:h-[420px]
                    rounded-[2rem]
                    overflow-hidden
                    border
                    border-white/10
                    shadow-2xl
                  "
                  style={{
                    boxShadow: `
                      0 0 80px ${currentTrack.theme.primary}55
                    `,
                  }}
                >
                  <Image
                    src={
                      currentTrack.cover
                    }
                    alt={
                      currentTrack.title
                    }
                    fill
                    className="object-cover"
                  />
                </motion.div>

                {/* TRACK INFO */}
                <div
                  className="
                    mt-12
                    text-center
                  "
                >
                  <p
                    className="
                      uppercase
                      tracking-[0.4em]
                      text-zinc-500
                      text-sm
                    "
                  >
                    Now Playing
                  </p>

                  <h1
                    className="
                      mt-5
                      text-5xl
                      md:text-7xl
                      font-black
                      leading-none
                    "
                  >
                    {
                      currentTrack.title
                    }
                  </h1>

                  <p
                    className="
                      mt-5
                      text-xl
                      text-zinc-400
                    "
                  >
                    {
                      currentTrack.artist
                    }
                  </p>
                </div>

                {/* CONTROLS */}
                <div
                  className="
                    flex
                    items-center
                    gap-8
                    mt-14
                  "
                >
                  <button
                    onClick={
                      prevTrack
                    }
                    className="
                      text-zinc-400
                      hover:text-white
                      transition
                    "
                  >
                    <SkipBack
                      size={30}
                    />
                  </button>

                  <motion.button
                    whileTap={{
                      scale: 0.92,
                    }}
                    onClick={
                      togglePlay
                    }
                    className="
                      w-20
                      h-20
                      rounded-full
                      bg-white
                      text-black
                      flex
                      items-center
                      justify-center
                    "
                  >
                    {isPlaying ? (
                      <Pause
                        size={34}
                      />
                    ) : (
                      <Play
                        size={34}
                        className="ml-1"
                      />
                    )}
                  </motion.button>

                  <button
                    onClick={
                      nextTrack
                    }
                    className="
                      text-zinc-400
                      hover:text-white
                      transition
                    "
                  >
                    <SkipForward
                      size={30}
                    />
                  </button>
                </div>

                {/* TIMELINE */}
                <div
                  className="
                    mt-14
                    w-full
                    max-w-2xl
                  "
                >
                  <div
                    className="
                      flex
                      justify-between
                      mb-3
                      text-sm
                      text-zinc-500
                    "
                  >
                    <span>
                      {formatTime(
                        currentTime,
                      )}
                    </span>

                    <span>
                      {formatTime(
                        duration,
                      )}
                    </span>
                  </div>

                  <div className="relative">
                    {/* PROGRESS GLOW */}
                    <div
                      className="
                        absolute
                        top-1/2
                        left-0
                        h-1.5
                        -translate-y-1/2
                        rounded-full
                        pointer-events-none
                      "
                      style={{
                        width: `${progress}%`,
                        background:
                          currentTrack
                            .theme
                            .primary,

                        boxShadow: `
                          0 0 20px ${currentTrack.theme.primary}
                        `,
                      }}
                    />

                    <input
                      type="range"
                      min={0}
                      max={
                        duration || 0
                      }
                      value={
                        currentTime
                      }
                      onChange={(e) =>
                        handleSeek(
                          Number(
                            e.target
                              .value,
                          ),
                        )
                      }
                      className="
                        relative
                        w-full
                        h-1.5
                        appearance-none
                        rounded-full
                        bg-white/10
                        cursor-pointer
                        accent-white
                      "
                    />
                  </div>
                </div>
              </div>

              {/* QUEUE PANEL */}
              <div
                className="
                  hidden
                  lg:flex
                  flex-col
                  border-l
                  border-white/10
                  bg-white/[0.03]
                  backdrop-blur-2xl
                  p-8
                  overflow-y-auto
                "
              >
                <div
                  className="
                    flex
                    items-center
                    gap-3
                    mb-10
                  "
                >
                  <Music2
                    size={22}
                    className="text-zinc-400"
                  />

                  <h2
                    className="
                      text-2xl
                      font-bold
                    "
                  >
                    Queue
                  </h2>
                </div>

                <div className="space-y-4">
                  {queue.map(
                    (track) => {
                      const active =
                        track.id ===
                        currentTrack.id;

                      return (
                        <motion.button
                          whileHover={{
                            scale: 1.02,
                          }}
                          key={track.id}
                          onClick={() =>
                            setTrack(
                              track,
                            )
                          }
                          className={`
                            w-full
                            flex
                            items-center
                            gap-4
                            p-4
                            rounded-2xl
                            border
                            transition-all
                            text-left
                            ${
                              active
                                ? "bg-white/10 border-white/20"
                                : "bg-white/[0.03] border-white/5 hover:bg-white/[0.06]"
                            }
                          `}
                        >
                          <div
                            className="
                              relative
                              w-14
                              h-14
                              rounded-xl
                              overflow-hidden
                              shrink-0
                            "
                          >
                            <Image
                              src={
                                track.cover
                              }
                              alt={
                                track.title
                              }
                              fill
                              className="object-cover"
                            />
                          </div>

                          <div className="min-w-0">
                            <h3
                              className="
                                text-white
                                truncate
                              "
                            >
                              {
                                track.title
                              }
                            </h3>

                            <p
                              className="
                                text-sm
                                text-zinc-400
                                truncate
                              "
                            >
                              {
                                track.artist
                              }
                            </p>
                          </div>
                        </motion.button>
                      );
                    },
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================
          MINI PLAYER
      ========================== */}

      <div
        className="
          fixed
          bottom-0
          left-0
          w-full
          z-[100]
          px-3
          pb-3
          pointer-events-none
        "
      >
        <motion.div
          initial={{
            y: 120,
            opacity: 0,
          }}
          animate={{
            y: 0,
            opacity: 1,
          }}
          transition={{
            duration: 1,
            ease: "easeOut",
          }}
          onClick={() =>
            setExpanded(true)
          }
          className="
            max-w-6xl
            mx-auto
            backdrop-blur-2xl
            bg-black/50
            border
            border-white/10
            rounded-3xl
            px-5
            py-4
            pointer-events-auto
            shadow-2xl
            cursor-pointer
          "
          style={{
            boxShadow: `
              0 0 50px ${currentTrack.theme.primary}22
            `,
          }}
        >
          {/* TOP */}
          <div
            className="
              flex
              items-center
              justify-between
              gap-4
            "
          >
            {/* TRACK */}
            <div
              className="
                flex
                items-center
                gap-4
                min-w-0
              "
            >
              <div
                className="
                  relative
                  w-14
                  h-14
                  rounded-xl
                  overflow-hidden
                  border
                  border-white/10
                  shrink-0
                "
              >
                <Image
                  src={
                    currentTrack.cover
                  }
                  alt={
                    currentTrack.title
                  }
                  fill
                  className="object-cover"
                />
              </div>

              <div className="min-w-0">
                <h3
                  className="
                    text-white
                    font-medium
                    truncate
                  "
                >
                  {
                    currentTrack.title
                  }
                </h3>

                <p
                  className="
                    text-sm
                    text-zinc-400
                    truncate
                  "
                >
                  {
                    currentTrack.artist
                  }
                </p>
              </div>
            </div>

            {/* CONTROLS */}
            <div
              className="
                flex
                items-center
                gap-4
              "
              onClick={(e) =>
                e.stopPropagation()
              }
            >
              <button
                onClick={prevTrack}
                className="
                  text-zinc-400
                  hover:text-white
                  transition
                "
              >
                <SkipBack
                  size={22}
                />
              </button>

              <motion.button
                whileTap={{
                  scale: 0.92,
                }}
                onClick={togglePlay}
                className="
                  w-12
                  h-12
                  rounded-full
                  bg-white
                  text-black
                  flex
                  items-center
                  justify-center
                  shadow-lg
                "
              >
                {isPlaying ? (
                  <Pause
                    size={22}
                  />
                ) : (
                  <Play
                    size={22}
                    className="ml-0.5"
                  />
                )}
              </motion.button>

              <button
                onClick={nextTrack}
                className="
                  text-zinc-400
                  hover:text-white
                  transition
                "
              >
                <SkipForward
                  size={22}
                />
              </button>
            </div>
          </div>

          {/* TIMELINE */}
          <div className="mt-4">
            <div
              className="
                flex
                items-center
                justify-between
                mb-2
                text-xs
                text-zinc-500
              "
            >
              <span>
                {formatTime(
                  currentTime,
                )}
              </span>

              <span>
                {formatTime(
                  duration,
                )}
              </span>
            </div>

            <div className="relative">
              <div
                className="
                  absolute
                  top-1/2
                  left-0
                  h-1
                  -translate-y-1/2
                  rounded-full
                  pointer-events-none
                "
                style={{
                  width: `${progress}%`,
                  background:
                    currentTrack.theme
                      .primary,

                  boxShadow: `
                    0 0 12px ${currentTrack.theme.primary}
                  `,
                }}
              />

              <input
                type="range"
                min={0}
                max={duration || 0}
                value={currentTime}
                onChange={(e) =>
                  handleSeek(
                    Number(
                      e.target.value,
                    ),
                  )
                }
                className="
                  relative
                  w-full
                  h-1
                  appearance-none
                  rounded-full
                  bg-white/10
                  cursor-pointer
                  accent-white
                "
              />
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}