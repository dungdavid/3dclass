"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import type { OrbitControls } from "@react-three/drei";

type TopDownCameraRigProps = {
  active: boolean;
  width: number;
  depth: number;
  controlsRef: React.RefObject<React.ComponentRef<typeof OrbitControls> | null>;
};

export function TopDownCameraRig({
  active,
  width,
  depth,
  controlsRef,
}: TopDownCameraRigProps) {
  const { camera } = useThree();

  useEffect(() => {
    if (!active) return;
    const height = Math.max(width, depth) * 0.9;
    camera.position.set(0, height, depth / 2);
    camera.lookAt(0, 0, depth / 2);
    controlsRef.current?.update();
  }, [active, width, depth, camera, controlsRef]);

  return null;
}
