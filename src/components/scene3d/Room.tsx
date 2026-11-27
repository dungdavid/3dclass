"use client";

import { useTileFloorTexture } from "./useTileFloorTexture";

const WALL_HEIGHT = 3.2;
const WALL_THICKNESS = 0.12;
const WALL_COLOR = "#f3efe4";

type RoomProps = {
  width: number;
  depth: number;
};

function Window({ positionZ, width }: { positionZ: number; width: number }) {
  return (
    <group position={[0, 1.6, positionZ]}>
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[0.06, 1.2, width]} />
        <meshStandardMaterial color="#8a7256" />
      </mesh>
      <mesh position={[0.01, 0, 0]}>
        <boxGeometry args={[0.03, 1.1, width - 0.12]} />
        <meshStandardMaterial
          color="#bfe3f0"
          transparent
          opacity={0.55}
          metalness={0.1}
          roughness={0.1}
        />
      </mesh>
      {/* rèm cửa vén sang một bên */}
      <mesh position={[0.02, 0.1, width / 2 - 0.1]}>
        <boxGeometry args={[0.04, 1.3, 0.14]} />
        <meshStandardMaterial color="#d98e73" />
      </mesh>
    </group>
  );
}

function Door({ positionZ }: { positionZ: number }) {
  return (
    <group position={[0, 1.1, positionZ]}>
      <mesh position={[0.02, 0, 0]}>
        <boxGeometry args={[0.07, 2.2, 1]} />
        <meshStandardMaterial color="#7a5230" />
      </mesh>
      <mesh position={[0.05, 0, -0.42]}>
        <boxGeometry args={[0.02, 0.08, 0.08]} />
        <meshStandardMaterial color="#d8c48a" />
      </mesh>
    </group>
  );
}

export function Room({ width, depth }: RoomProps) {
  const floorTexture = useTileFloorTexture(width / 1.2, depth / 1.2);
  const halfW = width / 2;

  return (
    <group>
      {/* sàn */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, depth / 2]}
        receiveShadow
      >
        <planeGeometry args={[width, depth]} />
        {floorTexture ? (
          <meshStandardMaterial map={floorTexture} />
        ) : (
          <meshStandardMaterial color="#e9e4da" />
        )}
      </mesh>

      {/* tường trước — có bảng/bục giảng gắn thêm từ component khác */}
      <mesh position={[0, WALL_HEIGHT / 2, -WALL_THICKNESS / 2]}>
        <boxGeometry args={[width, WALL_HEIGHT, WALL_THICKNESS]} />
        <meshStandardMaterial color={WALL_COLOR} />
      </mesh>

      {/* tường sau */}
      <mesh position={[0, WALL_HEIGHT / 2, depth + WALL_THICKNESS / 2]}>
        <boxGeometry args={[width, WALL_HEIGHT, WALL_THICKNESS]} />
        <meshStandardMaterial color={WALL_COLOR} />
      </mesh>

      {/* tường trái — có cửa ra vào gần phía bảng */}
      <mesh
        position={[-halfW - WALL_THICKNESS / 2, WALL_HEIGHT / 2, depth / 2]}
      >
        <boxGeometry args={[WALL_THICKNESS, WALL_HEIGHT, depth]} />
        <meshStandardMaterial color={WALL_COLOR} />
      </mesh>
      <group position={[-halfW, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <Door positionZ={1.6} />
      </group>

      {/* tường phải — cửa sổ dọc theo chiều dài phòng */}
      <mesh position={[halfW + WALL_THICKNESS / 2, WALL_HEIGHT / 2, depth / 2]}>
        <boxGeometry args={[WALL_THICKNESS, WALL_HEIGHT, depth]} />
        <meshStandardMaterial color={WALL_COLOR} />
      </mesh>
      <group position={[halfW, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        {Array.from({ length: Math.max(1, Math.floor(depth / 2.2)) }).map(
          (_, index) => (
            <Window key={index} positionZ={1.4 + index * 2.2} width={1.4} />
          ),
        )}
      </group>
    </group>
  );
}
