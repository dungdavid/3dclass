"use client";

type StudentDeskProps = {
  capacity: number;
};

function Chair({ x }: { x: number }) {
  return (
    // Ghế đặt phía sau bàn so với bảng (z dương = xa bảng hơn mặt bàn ở z=0),
    // để bàn nằm giữa bảng và học sinh — đúng hướng ngồi quay mặt lên bảng.
    <group position={[x, 0, 0.35]}>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.38, 0.04, 0.38]} />
        <meshStandardMaterial color="#b0875a" />
      </mesh>
      <mesh position={[0, 0.45, 0.17]}>
        <boxGeometry args={[0.38, 0.5, 0.04]} />
        <meshStandardMaterial color="#b0875a" />
      </mesh>
      {(
        [
          [-0.16, -0.16],
          [0.16, -0.16],
          [-0.16, 0.16],
          [0.16, 0.16],
        ] satisfies Array<[number, number]>
      ).map(([dx, dz], index) => (
        <mesh key={index} position={[dx, 0.11, dz]}>
          <boxGeometry args={[0.03, 0.22, 0.03]} />
          <meshStandardMaterial color="#5c432a" />
        </mesh>
      ))}
    </group>
  );
}

/** Bàn liền ghế kiểu phổ biến ở trường THCS Việt Nam — hỗ trợ 1 hoặc 2 học sinh. */
export function StudentDesk({ capacity }: StudentDeskProps) {
  const width = 0.5 * Math.max(capacity, 1) + 0.3;
  const seatXs =
    capacity >= 2
      ? Array.from({ length: capacity }, (_, i) => {
          const span = width - 0.5;
          return -span / 2 + (span / Math.max(capacity - 1, 1)) * i;
        })
      : [0];

  return (
    <group>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[width, 0.04, 0.42]} />
        <meshStandardMaterial color="#c79a67" />
      </mesh>
      {(
        [
          [-width / 2 + 0.08, -0.15],
          [width / 2 - 0.08, -0.15],
          [-width / 2 + 0.08, 0.15],
          [width / 2 - 0.08, 0.15],
        ] satisfies Array<[number, number]>
      ).map(([dx, dz], index) => (
        <mesh key={index} position={[dx, 0.22, dz]}>
          <boxGeometry args={[0.04, 0.44, 0.04]} />
          <meshStandardMaterial color="#8a6a46" />
        </mesh>
      ))}
      {seatXs.map((x, index) => (
        <Chair key={index} x={x} />
      ))}
    </group>
  );
}
