import Hero from "@/components/Hero";
import AlbumsSection from "@/components/AlbumsSection";

export default function Home() {
  return (
    <main className="bg-black text-white">
      <Hero />
      <div className="h-32 bg-gradient-to-b from-black to-zinc-950" />
      <AlbumsSection />
      <div className="h-32 bg-gradient-to-b from-black to-zinc-950" />
    </main>
  );
}