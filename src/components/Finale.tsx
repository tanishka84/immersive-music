"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp } from "lucide-react";

export function CinematicEntrance() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (window.location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("immersive-intro-v2")) return;
      sessionStorage.setItem("immersive-intro-v2", "seen");
    } catch { /* Storage is optional. */ }
    const frame = requestAnimationFrame(() => setVisible(true));
    const end = window.setTimeout(() => setVisible(false), 960);
    const dismiss = (event: KeyboardEvent) => { if (event.key === "Escape" || event.key === "Tab") setVisible(false); };
    window.addEventListener("keydown", dismiss);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(end);
      window.removeEventListener("keydown", dismiss);
    };
  }, []);
  if (!visible) return null;
  return (
    <div className="cinematic-intro" aria-hidden="true">
      <strong>Immersive</strong>
      <span>Sound takes shape.</span>
    </div>
  );
}

export default function Finale({ enabled }: { enabled: boolean }) {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = section.current;
    if (!element || !enabled) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const first = element.querySelector("[data-finale-first]");
      const last = element.querySelector("[data-finale-last]");
      const rings = element.querySelector("[data-finale-rings]");
      const field = element.querySelector("canvas");
      const context = field?.getContext("2d");
      if (!first || !last || !rings || !field || !context) return;
      let progress = 0;
      let pointer = -1;
      let frame = 0;
      const glyphs = " ·:+×=~";
      const draw = () => {
        frame = 0;
        const width = field.width;
        const height = field.height;
        context.clearRect(0, 0, width, height);
        context.font = "10px monospace";
        context.fillStyle = "#5b2337";
        for (let y = 10; y < height; y += 13) {
          for (let x = 4; x < width; x += 12) {
            const offset = pointer < 0 ? 0 : Math.max(0, 1 - Math.abs(x / width - pointer) * 4) * 2.4;
            const wave = Math.sin(x * .019 + Math.sin(y * .034) * 1.7 + progress * 12 + offset);
            const fold = Math.cos(y * .037 - progress * 7 + x * .013);
            context.globalAlpha = .12 + Math.abs(wave * fold) * .34;
            context.fillText(glyphs[Math.round(Math.abs(wave * fold) * (glyphs.length - 1))], x, y);
          }
        }
      };
      const invalidate = () => { if (!frame) frame = requestAnimationFrame(draw); };
      const resize = new ResizeObserver(() => {
        field.width = Math.min(950, element.clientWidth);
        field.height = Math.min(520, Math.round(element.clientHeight * .74));
        invalidate();
      });
      resize.observe(element);
      const move = (event: PointerEvent) => {
        const bounds = element.getBoundingClientRect();
        pointer = (event.clientX - bounds.left) / bounds.width;
        invalidate();
      };
      const leave = () => { pointer = -1; invalidate(); };
      element.addEventListener("pointermove", move, { passive: true });
      element.addEventListener("pointerleave", leave);
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: element, start: "top bottom", end: "bottom bottom", scrub: true,
          onUpdate: (state) => {
            progress = state.progress;
            element.dataset.finaleProgress = progress.toFixed(3);
            invalidate();
          },
        },
      });
      timeline.fromTo(first, { xPercent: -11 }, { xPercent: 8 }, 0)
        .fromTo(last, { xPercent: 12 }, { xPercent: -7 }, 0)
        .fromTo(rings, { scale: .78, rotation: -20 }, { scale: 1.32, rotation: 16 }, 0);
      return () => {
        resize.disconnect();
        cancelAnimationFrame(frame);
        element.removeEventListener("pointermove", move);
        element.removeEventListener("pointerleave", leave);
        delete element.dataset.finaleProgress;
      };
    }, element);
    return () => {
      media.revert();
      delete element.dataset.finaleProgress;
    };
  }, [enabled]);

  return (
    <section className="finale" id="finale" ref={section} aria-labelledby="finale-heading" data-finale>
      <div className="finale-rings" data-finale-rings aria-hidden="true" />
      <canvas className="finale-field" aria-hidden="true" />
      <h2 id="finale-heading" className="finale-title">
        <span data-finale-first>Sound</span>{" "}
        <span data-finale-last>takes shape.</span>
      </h2>
      <a className="btn finale-return" href="#top">Back to top <ArrowUp size={17} aria-hidden="true" /></a>
    </section>
  );
}
