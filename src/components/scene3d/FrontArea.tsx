"use client";

function Blackboard() {
  return (
    <group position={[0, 1.6, 0.03]}>
      <mesh>
        <boxGeometry args={[2.6, 1.3, 0.05]} />
        <meshStandardMaterial color="#5b3a1e" />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <boxGeometry args={[2.4, 1.1, 0.02]} />
        <meshStandardMaterial color="#1f5c3c" />
      </mesh>
    </group>
  );
}

function Podium() {
  return (
    <mesh position={[0, 0.05, 0.9]}>
      <boxGeometry args={[2.2, 0.1, 1.6]} />
      <meshStandardMaterial color="#d8cdb8" />
    </mesh>
  );
}

function TeacherDesk() {
  return (
    <group position={[0.9, 0, 1.3]}>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.9, 0.06, 0.5]} />
        <meshStandardMaterial color="#8a6a46" />
      </mesh>
      {(
        [
          [-0.38, -0.2],
          [0.38, -0.2],
          [-0.38, 0.2],
          [0.38, 0.2],
        ] satisfies Array<[number, number]>
      ).map(([x, z], index) => (
        <mesh key={index} position={[x, 0.2, z]}>
          <boxGeometry args={[0.05, 0.4, 0.05]} />
          <meshStandardMaterial color="#6b4e34" />
        </mesh>
      ))}
    </group>
  );
}

/** Khu vực phía trước lớp: bảng, bục giảng, bàn giáo viên. */
export function FrontArea() {
  return (
    <group>
      <Blackboard />
      <Podium />
      <TeacherDesk />
    </group>
  );
}
