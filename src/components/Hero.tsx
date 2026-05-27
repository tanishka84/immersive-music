"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import ParticlesScene from "@/scenes/ParticlesScene";

interface Props {
  audioLevel?: number;
}

export default function Hero({ audioLevel = 0 }: Props) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  // Intro animations
  useEffect(() => {
    if (!titleRef.current || !subtitleRef.current || !glowRef.current) return;

    const tl = gsap.timeline();

    tl.fromTo(
      titleRef.current,
      {
        opacity: 0,
        y: 100,
      },
      {
        opacity: 1,
        y: 0,
        duration: 1.4,
        ease: "power4.out",
      }
    );

    tl.fromTo(
      subtitleRef.current,
      {
        opacity: 0,
        y: 40,
      },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power3.out",
      },
      "-=0.8"
    );

    // Floating glow animation
    gsap.to(glowRef.current, {
      y: 30,
      duration: 4,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    // Mouse movement effect
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 40;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;

      gsap.to(glowRef.current, {
        x,
        duration: 1.5,
        ease: "power3.out",
      });

      gsap.to(glowRef.current, {
        y: y + 30,
        duration: 1.5,
        ease: "power3.out",
      });
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // Reactive audio glow
  useEffect(() => {
    if (!glowRef.current) return;

    gsap.to(glowRef.current, {
      scale: 1 + audioLevel * 0.002,
      duration: 0.2,
      ease: "power2.out",
    });
  }, [audioLevel]);

  return (
    <section className="relative h-screen overflow-hidden bg-black flex items-center justify-center">
      <ParticlesScene />

      {/* Background Glow */}
      <div
        ref={glowRef}
        className="absolute w-[500px] h-[500px] bg-purple-500/30 blur-[120px] rounded-full"
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-black" />

      {/* Content */}
      <div className="relative z-10 text-center px-6">
        <p className="uppercase tracking-[0.5em] text-zinc-500 mb-6">
          Immersive Audio Experience
        </p>

        <h1
          ref={titleRef}
          className="text-7xl md:text-[10rem] font-black leading-none tracking-tight"
        >
          FEEL
          <br />
          MUSIC
        </h1>

        <p
          ref={subtitleRef}
          className="max-w-xl mx-auto mt-8 text-zinc-400 text-lg"
        >
          A cinematic music experience crafted with immersive motion,
          reactive visuals, and modern web technologies.
        </p>

        {/* Scroll Indicator */}
        <div className="mt-16 animate-bounce text-zinc-500">
          Scroll ↓
        </div>
      </div>
    </section>
  );
}