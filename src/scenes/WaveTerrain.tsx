"use client";

import { Canvas, useFrame } from "@react-three/fiber";

import {
  MeshWobbleMaterial,
} from "@react-three/drei";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import * as THREE from "three";

interface Props {
  audioLevel?: number;
}

function Terrain({
  audioLevel = 0,
  isMobile,
}: Props & { isMobile: boolean }) {
  const meshRef =
    useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    return new THREE.PlaneGeometry(
      20,
      20,
      isMobile ? 32 : 64,
      isMobile ? 32 : 64,
    );
  }, [isMobile]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (!meshRef.current) return;

    const time =
      state.clock.elapsedTime;

    const positions =
      geometry.attributes.position;

    // Smoothed audio influence
    const intensity =
      audioLevel * 0.0035;

    for (
      let i = 0;
      i < positions.count;
      i++
    ) {
      const x = positions.getX(i);

      const y = positions.getY(i);

      const wave =
        Math.sin(
          x * 0.8 + time,
        ) * 0.3;

      const ripple =
        Math.cos(
          y * 0.5 +
            time * 1.5,
        ) * 0.2;

      const audioWave =
        Math.sin(time * 4) *
        intensity;

      positions.setZ(
        i,
        wave +
          ripple +
          audioWave,
      );
    }

    positions.needsUpdate =
      true;

    // Cinematic floating camera
    state.camera.position.x =
      Math.sin(time * 0.1) *
      0.5;

    state.camera.position.y =
      4 +
      Math.cos(time * 0.15) *
        0.2;

    state.camera.position.z =
      8 +
      Math.cos(time * 0.1) *
        0.3;

    state.camera.lookAt(
      0,
      0,
      0,
    );

    // Environmental drift
    meshRef.current.rotation.z =
      Math.sin(time * 0.1) *
      0.05;
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[
        -Math.PI / 2.2,
        0,
        0,
      ]}
      position={[0, -2, 0]}
      geometry={geometry}
    >
      <MeshWobbleMaterial
        factor={0.15}
        speed={1}
        color="#7c3aed"
        wireframe
      />
    </mesh>
  );
}

export default function WaveTerrain({
  audioLevel = 0,
}: Props) {
  const [isMobile, setIsMobile] =
    useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(
        window.innerWidth < 768,
      );
    };

    checkMobile();

    window.addEventListener(
      "resize",
      checkMobile,
    );

    return () => {
      window.removeEventListener(
        "resize",
        checkMobile,
      );
    };
  }, []);

  return (
    <div className="absolute inset-0 opacity-30 pointer-events-none">
      <Canvas
        className="pointer-events-none"
        dpr={isMobile ? 1 : [1, 2]}
        gl={{
          antialias: !isMobile,
          powerPreference:
            "high-performance",
        }}
        camera={{
          position: [0, 4, 8],
          fov: 60,
        }}
      >
        <fog
          attach="fog"
          args={[
            "#050505",
            3,
            18,
          ]}
        />

        <ambientLight
          intensity={0.3}
        />

        <pointLight
          position={[2, 5, 2]}
          intensity={
            4 +
            audioLevel * 0.01
          }
          color="#8b5cf6"
        />

        <Terrain
          audioLevel={
            audioLevel
          }
          isMobile={
            isMobile
          }
        />
      </Canvas>
    </div>
  );
}