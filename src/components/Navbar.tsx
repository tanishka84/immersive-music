"use client";

import Link from "next/link";

import {
  Menu,
  Search,
  X,
} from "lucide-react";

import { useState } from "react";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

import SearchOverlay from "./SearchOverlay";

const links = [
  {
    href: "/",
    label: "Home",
  },
  {
    href: "/explore",
    label: "Explore",
  },
  {
    href: "/experience",
    label: "Experience",
  },
  {
    href: "/library",
    label: "Library",
  },
  {
    href: "/about",
    label: "About",
  },
];

export default function Navbar() {
  const [searchOpen, setSearchOpen] =
    useState(false);

  const [open, setOpen] =
    useState(false);

  return (
    <>
      <nav
        className="
          fixed
          top-0
          left-0
          w-full
          z-50
          px-4
          md:px-8
          py-4
          md:py-6
        "
      >
        <div
          className="
            max-w-7xl
            mx-auto
            backdrop-blur-2xl
            bg-white/5
            border
            border-white/10
            rounded-full
            px-5
            md:px-6
            py-4
            flex
            items-center
            justify-between
          "
        >
          {/* Logo */}
          <Link
            href="/"
            className="
              font-black
              tracking-[0.3em]
              text-sm
              md:text-base
              shrink-0
            "
          >
            IMMERSIVE
          </Link>

          {/* Desktop Navigation */}
          <div
            className="
              hidden
              md:flex
              items-center
              gap-8
              text-sm
              text-zinc-300
            "
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="
                  hover:text-white
                  transition
                "
              >
                {link.label}
              </Link>
            ))}

            {/* Search Button */}
            <button
              onClick={() =>
                setSearchOpen(true)
              }
              className="
                flex
                items-center
                gap-2
                hover:text-white
                transition
              "
            >
              <Search size={16} />

              <span>Search</span>
            </button>
          </div>

          {/* Mobile Actions */}
          <div
            className="
              flex
              items-center
              gap-3
              md:hidden
            "
          >
            {/* Search */}
            <button
              onClick={() =>
                setSearchOpen(true)
              }
              className="
                text-white/80
                hover:text-white
                transition
              "
            >
              <Search size={20} />
            </button>

            {/* Menu */}
            <button
              onClick={() =>
                setOpen(!open)
              }
              className="
                text-white/80
                hover:text-white
                transition
              "
            >
              {open ? (
                <X size={24} />
              ) : (
                <Menu size={24} />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* =========================
          MOBILE MENU OVERLAY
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
              inset-0
              z-40
              bg-black/95
              backdrop-blur-2xl
              flex
              flex-col
              items-center
              justify-center
              gap-10
            "
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() =>
                  setOpen(false)
                }
                className="
                  text-3xl
                  font-bold
                  text-white
                  hover:text-zinc-300
                  transition
                "
              >
                {link.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================
          SEARCH OVERLAY
      ========================== */}

      <SearchOverlay
        open={searchOpen}
        setOpen={setSearchOpen}
      />
    </>
  );
}