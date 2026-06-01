"use client";

import { albums } from "@/lib/albums";
import AlbumCard from "./AlbumCard";
import { motion } from "framer-motion";

export default function AlbumsSection() {
  return (
    <section className="min-h-screen bg-black text-white px-6 py-32">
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
        className="max-w-7xl mx-auto"
      >
        {/* Heading */}
        <div className="mb-20">
          <p className="uppercase tracking-[0.4em] text-zinc-500 mb-6">
            Featured Experiences
          </p>

          <h2 className="text-4xl md:text-6xl font-black leading-tight max-w-4xl">
            Explore immersive cinematic albums.
          </h2>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {albums.map((album) => (
            <AlbumCard
              key={album.id}
              id={album.id}
              title={album.title}
              artist={album.artist}
              cover={album.cover}
              tracks={album.tracks}
              theme={album.theme}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
