"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const links = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/experience", label: "Experience" },
  { href: "/library", label: "Library" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const [open, setOpen] =
    useState(false);

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 px-4 md:px-8 py-6">

        <div className="max-w-7xl mx-auto backdrop-blur-2xl bg-white/5 border border-white/10 rounded-full px-6 py-4 flex items-center justify-between">

          <Link
            href="/"
            className="font-black tracking-[0.3em]"
          >
            IMMERSIVE
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex gap-8 text-sm text-zinc-300">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-white transition"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden"
          >
            {open ? <X /> : <Menu />}
          </button>

        </div>
      </nav>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-40 flex flex-col items-center justify-center gap-8 text-3xl font-bold"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}