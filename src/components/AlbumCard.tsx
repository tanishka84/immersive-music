"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import Image from "next/image";
import { usePlayerStore } from "@/store/usePlayerStore";

interface Props {
  id: number;
  title: string;
  artist: string;
  image: string;
  audio: string;
}

export default function AlbumCard({
  id,
  title,
  artist,
  image,
  audio,
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null);

  const { setTrack } =
    usePlayerStore();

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
    <motion.div
      ref={cardRef}
      onClick={() =>
        setTrack({
          id,
          title,
          artist,
          audio,
          cover: image,
        })
      }
      whileHover={{
        y: -10,
        scale: 1.03,
      }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 15,
      }}
      className="group relative overflow-hidden rounded-4xl bg-zinc-900 border border-white/10 cursor-pointer"
    >
      {/* Image */}
      <div className="overflow-hidden rounded-4xl">
        <motion.div
          whileHover={{
            scale: 1.08,
          }}
          transition={{
            duration: 0.6,
          }}
          className="relative h-105 w-full"
        >
          <Image
            src={image}
            alt={title}
            sizes="(max-width: 768px) 100vw, 33vw"
            fill
            className="object-cover"
          />
        </motion.div>
      </div>

      {/* Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

      {/* Content */}
      <div className="absolute bottom-0 p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-zinc-400">
          {artist}
        </p>

        <h3 className="text-3xl font-bold mt-2">
          {title}
        </h3>
      </div>

      {/* Hover Glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 bg-white/5" />
    </motion.div>
  );
}