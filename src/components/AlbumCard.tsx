"use client";

import { motion } from "framer-motion";

import { useEffect, useRef } from "react";

import gsap from "gsap";

import Image from "next/image";

import Link from "next/link";

interface Props {
  id: string;

  title: string;

  artist: string;

  cover: string;

  tracks: any[];

  theme: {
    primary: string;
    secondary: string;
    fog: string;
  };
}

export default function AlbumCard({
  id,
  title,
  artist,
  cover,
  tracks,
  theme,
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = cardRef.current;

    if (!element) return;

    gsap.to(element, {
      y: -12,

      duration: 2,

      repeat: -1,

      yoyo: true,

      ease: "sine.inOut",
    });
  }, []);

  return (
    <Link href={`/albums/${id}`} className="block">
      <motion.div
        ref={cardRef}
        whileHover={{
          y: -10,

          scale: 1.03,
        }}
        transition={{
          type: "spring",

          stiffness: 200,

          damping: 15,
        }}
        className="
          group
          relative
          overflow-hidden
          rounded-4xl
          bg-zinc-900
          border
          border-white/10
          cursor-pointer
        "
      >
        {/* =========================
            GLOW
        ========================== */}

        <div
          className="
            absolute
            inset-0
            opacity-0
            group-hover:opacity-30
            blur-3xl
            transition-all
            duration-700
            z-0
          "
          style={{
            background: theme.primary,
          }}
        />

        {/* =========================
            IMAGE
        ========================== */}

        <div className="overflow-hidden rounded-4xl">
          <motion.div
            whileHover={{
              scale: 1.08,
            }}
            transition={{
              duration: 0.6,
            }}
            className="
              relative
              h-[420px]
              w-full
            "
          >
            <Image
              src={cover}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="
                object-cover
                transition-transform
                duration-700
              "
            />
          </motion.div>
        </div>

        {/* =========================
            OVERLAY
        ========================== */}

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

        {/* =========================
            CONTENT
        ========================== */}

        <div
          className="
            absolute
            bottom-0
            p-6
            z-10
          "
        >
          <p
            className="
              text-sm
              uppercase
              tracking-[0.3em]
              text-zinc-400
            "
          >
            {artist}
          </p>

          <h3
            className="
              text-3xl
              font-bold
              mt-2
              text-white
            "
          >
            {title}
          </h3>
        </div>

        {/* =========================
            HOVER LAYER
        ========================== */}

        <div
          className="
            absolute
            inset-0
            opacity-0
            group-hover:opacity-100
            transition
            duration-500
            bg-white/[0.03]
          "
        />
      </motion.div>
    </Link>
  );
}
