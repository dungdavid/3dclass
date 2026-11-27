"use client";

type FluorescentLightProps = {
  position: [number, number, number];
};

export function FluorescentLight({ position }: FluorescentLightProps) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[1.2, 0.04, 0.16]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.8}
        />
      </mesh>
      <pointLight intensity={8} distance={6} decay={2} />
    </group>
  );
}
