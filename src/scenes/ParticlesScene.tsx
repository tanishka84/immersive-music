"use client";

import { Canvas, useFrame } from "@react-three/fiber";

import { Points, PointMaterial } from "@react-three/drei";

import { useRef, useMemo, useEffect, useState } from "react";

import * as THREE from "three";

function Particles({
  audioLevel = 0,
  isMobile,
  interactive = true,
}: {
  audioLevel?: number;
  isMobile: boolean;
  interactive?: boolean;
}) {
  const ref = useRef<THREE.Points>(null);

  const particleCount = isMobile ? 1200 : 3000;

  const particles = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;

      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;

      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }

    return positions;
  }, [particleCount]);

  useFrame((state) => {
    if (!ref.current) return;

    // Subtle audio reactivity
    const intensity = 0.08 + audioLevel * 0.0004;

    // Mouse reactive drift
    if (interactive) {
      ref.current.rotation.x = state.mouse.y * intensity;

      ref.current.rotation.y = state.mouse.x * intensity;
    } else {
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.08) * 0.03;

      ref.current.rotation.y = Math.cos(state.clock.elapsedTime * 0.06) * 0.03;
    }

    // Atmospheric floating motion
    ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.05) * 0.05;
  });

  return (
    <Points ref={ref} positions={particles} stride={3} frustumCulled>
      <PointMaterial
        transparent
        color="#ffffff"
        size={isMobile ? 0.012 : 0.015}
        opacity={Math.min(0.6, 0.35 + audioLevel * 0.0003)}
        sizeAttenuation
        depthWrite={false}
      />
    </Points>
  );
}

interface Props {
  audioLevel?: number;
  interactive?: boolean;
}

export default function ParticlesScene({
  audioLevel = 0,
  interactive = true,
}: Props) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();

    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  return (
    <div
      className="
        absolute
        inset-0
        pointer-events-none
        z-0
      "
    >
      <Canvas
        className="pointer-events-none"
        camera={{
          position: [0, 0, 5],
        }}
        dpr={isMobile ? 1 : [1, 1.5]}
        gl={{
          antialias: false,
          alpha: true,
        }}
      >
        <Particles
          audioLevel={audioLevel}
          isMobile={isMobile}
          interactive={interactive}
        />
      </Canvas>
    </div>
  );
}
