"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";

type CeilingFanProps = {
  position: [number, number, number];
};

export function CeilingFan({ position }: CeilingFanProps) {
  const bladesRef = useRef<Group>(null);

  useFrame((_, delta) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.y += delta * 3;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
        <meshStandardMaterial color="#4a4a4a" />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.08, 0.08, 0.1, 12]} />
        <meshStandardMaterial color="#3a3a3a" />
      </mesh>
      <group ref={bladesRef}>
        {[0, 1, 2].map((index) => (
          <mesh
            key={index}
            rotation={[0, (index * Math.PI * 2) / 3, 0]}
            position={[0.3, 0, 0]}
          >
            <boxGeometry args={[0.6, 0.015, 0.12]} />
            <meshStandardMaterial color="#8a8a8a" />
          </mesh>
        ))}
      </group>
    </group>
  );
}
