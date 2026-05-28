"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";

import * as THREE from "three";

import "@/shaders/AuroraMaterial";

interface Props {
  audioLevel?: number;
}

function AuroraPlane({ audioLevel = 0 }: { audioLevel?: number }) {
  const materialRef = useRef<any>(null);

  useFrame((state) => {
    if (!materialRef.current) return;

    materialRef.current.uTime =
      state.clock.elapsedTime * (1 + audioLevel * 0.004);
  });

  return (
    <mesh scale={[12, 12, 1]}>
      <planeGeometry args={[2, 2]} />

      {/* @ts-ignore */}
      <auroraMaterial ref={materialRef} />
    </mesh>
  );
}

export default function AuroraScene({ audioLevel = 0 }: Props) {
  return (
    <div className="absolute inset-0 opacity-40">
      <Canvas dpr={[1, 1.5]} gl={{ antialias: false }}>
        <ambientLight intensity={0.4} />

        <pointLight
          position={[2, 2, 2]}
          intensity={2 + audioLevel * 0.01}
          color="#8b5cf6"
        />

        <AuroraPlane audioLevel={audioLevel} />
      </Canvas>
    </div>
  );
}
