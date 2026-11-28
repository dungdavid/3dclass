"use client";

import { RoundedBox, Outlines, Billboard, Text } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import type { AvatarPreset } from "@/lib/avatar-presets";

const PANTS_COLOR = "#273549";
const SOCK_COLOR = "#f4f4f4";

type PersonFigureProps = {
  preset: AvatarPreset;
  name?: string;
  outfitColor?: string | null;
  selected?: boolean;
  ringColor?: string | null;
  onClick?: (event: ThreeEvent<MouseEvent>) => void;
};

function Hair({ preset }: { preset: AvatarPreset }) {
  switch (preset.hairStyle) {
    case "STYLE_1":
      return (
        <RoundedBox
          args={[0.26, 0.1, 0.24]}
          radius={0.04}
          position={[0, 0.3, 0]}
        >
          <meshStandardMaterial color={preset.hairColor} />
        </RoundedBox>
      );
    case "STYLE_2":
      return (
        <RoundedBox
          args={[0.3, 0.2, 0.28]}
          radius={0.05}
          position={[0, 0.27, -0.01]}
        >
          <meshStandardMaterial color={preset.hairColor} />
        </RoundedBox>
      );
    case "STYLE_3":
      return (
        <group>
          <RoundedBox
            args={[0.28, 0.14, 0.26]}
            radius={0.04}
            position={[0, 0.29, 0]}
          >
            <meshStandardMaterial color={preset.hairColor} />
          </RoundedBox>
          <RoundedBox
            args={[0.24, 0.32, 0.08]}
            radius={0.03}
            position={[0, 0.1, -0.15]}
          >
            <meshStandardMaterial color={preset.hairColor} />
          </RoundedBox>
        </group>
      );
    default:
      return null;
  }
}

/** Khối người đơn giản (đầu/thân/tay/chân) dùng chung cho học sinh và giáo viên. */
export function PersonFigure({
  preset,
  name,
  outfitColor,
  selected,
  ringColor,
  onClick,
}: PersonFigureProps) {
  const isFemale = preset.gender === "FEMALE";
  const resolvedOutfitColor = outfitColor ?? preset.outfitColor;

  return (
    <group
      onClick={onClick}
      onPointerOver={(event) => {
        if (onClick) document.body.style.cursor = "pointer";
        event.stopPropagation();
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {ringColor && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.28, 0.36, 32]} />
          <meshStandardMaterial
            color={ringColor}
            emissive={ringColor}
            emissiveIntensity={0.4}
          />
        </mesh>
      )}

      {/* chân */}
      {isFemale ? (
        <>
          <RoundedBox
            args={[0.3, 0.16, 0.22]}
            radius={0.02}
            position={[0, 0.45, 0]}
          >
            <meshStandardMaterial color={PANTS_COLOR} />
          </RoundedBox>
          <mesh position={[-0.08, 0.2, 0]}>
            <boxGeometry args={[0.12, 0.34, 0.14]} />
            <meshStandardMaterial color={SOCK_COLOR} />
          </mesh>
          <mesh position={[0.08, 0.2, 0]}>
            <boxGeometry args={[0.12, 0.34, 0.14]} />
            <meshStandardMaterial color={SOCK_COLOR} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[-0.09, 0.26, 0]}>
            <boxGeometry args={[0.14, 0.52, 0.16]} />
            <meshStandardMaterial color={PANTS_COLOR} />
          </mesh>
          <mesh position={[0.09, 0.26, 0]}>
            <boxGeometry args={[0.14, 0.52, 0.16]} />
            <meshStandardMaterial color={PANTS_COLOR} />
          </mesh>
        </>
      )}

      {/* thân */}
      <RoundedBox
        args={[0.36, 0.42, 0.22]}
        radius={0.03}
        position={[0, 0.73, 0]}
      >
        <meshStandardMaterial color={resolvedOutfitColor} />
      </RoundedBox>

      {/* tay */}
      <mesh position={[-0.24, 0.72, 0]}>
        <boxGeometry args={[0.12, 0.38, 0.14]} />
        <meshStandardMaterial color={resolvedOutfitColor} />
      </mesh>
      <mesh position={[0.24, 0.72, 0]}>
        <boxGeometry args={[0.12, 0.38, 0.14]} />
        <meshStandardMaterial color={resolvedOutfitColor} />
      </mesh>

      {/* đầu */}
      <group position={[0, 1.08, 0]}>
        <RoundedBox args={[0.28, 0.28, 0.26]} radius={0.06}>
          <meshStandardMaterial color={preset.bodyColor} />
        </RoundedBox>
        <Hair preset={preset} />
      </group>

      {name && (
        <Billboard position={[0, 1.48, 0]}>
          <Text
            fontSize={0.1}
            color="#1f2937"
            anchorX="center"
            anchorY="bottom"
            outlineWidth={0.008}
            outlineColor="#ffffff"
          >
            {name}
          </Text>
        </Billboard>
      )}

      {selected && (
        <RoundedBox
          args={[0.4, 1.3, 0.3]}
          radius={0.05}
          position={[0, 0.65, 0]}
        >
          <meshBasicMaterial transparent opacity={0} />
          <Outlines thickness={3} color="#2458c4" />
        </RoundedBox>
      )}
    </group>
  );
}
