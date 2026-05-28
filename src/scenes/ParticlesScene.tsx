"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import { useRef, useMemo } from "react";
import * as THREE from "three";

function Particles({ audioLevel = 0 }: { audioLevel?: number }) {
  const ref = useRef<THREE.Points>(null);

  const particles = useMemo(() => {
    const positions = new Float32Array(5000 * 3);

    for (let i = 0; i < 5000; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }

    return positions;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;

    const intensity = 0.1 + audioLevel * 0.0005;

    ref.current.rotation.x = state.mouse.y * intensity;

    ref.current.rotation.y = state.mouse.x * intensity;
  });

  return (
    <Points ref={ref} positions={particles} stride={3} frustumCulled>
      <PointMaterial
        transparent
        color="#ffffff"
        size={0.015}
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
      />
    </Points>
  );
}

interface Props {
  audioLevel?: number;
}

export default function ParticlesScene({ audioLevel = 0 }: Props) {
  return (
    <div className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 0, 5] }}
        dpr={[1, 1.5]}
        gl={{ antialias: false }}
      >
        <Particles audioLevel={audioLevel} />
      </Canvas>
    </div>
  );
}
