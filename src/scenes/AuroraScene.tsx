"use client";

import {
  Canvas,
  useFrame,
} from "@react-three/fiber";

import { useRef } from "react";

import "@/shaders/AuroraMaterial";

interface Props {
  audioLevel?: number;
}

function AuroraPlane({
  audioLevel = 0,
}: {
  audioLevel?: number;
}) {
  const materialRef =
    useRef<any>(null);

  useFrame((state) => {
    if (!materialRef.current)
      return;

    // Reactive shader speed
    materialRef.current.uTime =
      state.clock.elapsedTime *
      (1 +
        audioLevel * 0.004);

    // Subtle reactive intensity
    materialRef.current.uIntensity =
      0.6 +
      audioLevel * 0.002;
  });

  return (
    <mesh scale={[12, 12, 1]}>
      <planeGeometry
        args={[2, 2]}
      />

      {/* @ts-ignore */}
      <auroraMaterial
        ref={materialRef}
      />
    </mesh>
  );
}

export default function AuroraScene({
  audioLevel = 0,
}: Props) {
  return (
    <div
      className="
        absolute
        inset-0
        opacity-40
        pointer-events-none
      "
    >
      <Canvas
        className="pointer-events-none"
        dpr={[1, 1.5]}
        gl={{
          antialias: false,
          alpha: true,
        }}
        camera={{
          position: [0, 0, 1],
          fov: 75,
        }}
      >
        <ambientLight
          intensity={0.4}
        />

        <pointLight
          position={[2, 2, 2]}
          intensity={
            2 +
            audioLevel * 0.01
          }
          color="#8b5cf6"
        />

        <AuroraPlane
          audioLevel={
            audioLevel
          }
        />
      </Canvas>
    </div>
  );
}