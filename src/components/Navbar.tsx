"use client";

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 w-full z-50 px-6 py-6">

      <div className="max-w-7xl mx-auto flex items-center justify-between backdrop-blur-xl bg-white/5 border border-white/10 rounded-full px-6 py-4">

        <h1 className="font-black tracking-wider">
          IMMERSIVE
        </h1>

        <div className="flex gap-6 text-sm text-zinc-300">
          <button>Experience</button>
          <button>Albums</button>
          <button>Contact</button>
        </div>

      </div>
    </nav>
  );
}