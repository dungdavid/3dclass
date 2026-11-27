import type { Gender } from "@/generated/prisma/client";

export type AvatarRole = "STUDENT" | "TEACHER";

export type HairStyle = "STYLE_1" | "STYLE_2" | "STYLE_3";

export type AvatarPreset = {
  id: string;
  gender: Gender;
  role: AvatarRole;
  label: string;
  bodyColor: string;
  hairStyle: HairStyle;
  hairColor: string;
  outfitColor: string;
};

export const AVATAR_PRESETS: readonly AvatarPreset[] = [
  {
    id: "male_1",
    gender: "MALE",
    role: "STUDENT",
    label: "Học sinh nam 1",
    bodyColor: "#f1c9a0",
    hairStyle: "STYLE_1",
    hairColor: "#2b2320",
    outfitColor: "#2458c4",
  },
  {
    id: "male_2",
    gender: "MALE",
    role: "STUDENT",
    label: "Học sinh nam 2",
    bodyColor: "#e3ad80",
    hairStyle: "STYLE_2",
    hairColor: "#1a1a1a",
    outfitColor: "#1f8a4c",
  },
  {
    id: "male_3",
    gender: "MALE",
    role: "STUDENT",
    label: "Học sinh nam 3",
    bodyColor: "#f1c9a0",
    hairStyle: "STYLE_3",
    hairColor: "#3b2a1a",
    outfitColor: "#c0392b",
  },
  {
    id: "female_1",
    gender: "FEMALE",
    role: "STUDENT",
    label: "Học sinh nữ 1",
    bodyColor: "#f1c9a0",
    hairStyle: "STYLE_1",
    hairColor: "#2b2320",
    outfitColor: "#d63384",
  },
  {
    id: "female_2",
    gender: "FEMALE",
    role: "STUDENT",
    label: "Học sinh nữ 2",
    bodyColor: "#e3ad80",
    hairStyle: "STYLE_2",
    hairColor: "#4a2e18",
    outfitColor: "#6f42c1",
  },
  {
    id: "female_3",
    gender: "FEMALE",
    role: "STUDENT",
    label: "Học sinh nữ 3",
    bodyColor: "#f1c9a0",
    hairStyle: "STYLE_3",
    hairColor: "#1a1a1a",
    outfitColor: "#20a39e",
  },
  {
    id: "teacher_male",
    gender: "MALE",
    role: "TEACHER",
    label: "Giáo viên nam",
    bodyColor: "#e3ad80",
    hairStyle: "STYLE_1",
    hairColor: "#1a1a1a",
    outfitColor: "#1c2541",
  },
  {
    id: "teacher_female",
    gender: "FEMALE",
    role: "TEACHER",
    label: "Giáo viên nữ",
    bodyColor: "#f1c9a0",
    hairStyle: "STYLE_2",
    hairColor: "#2b2320",
    outfitColor: "#6a2c70",
  },
] as const;

export function findAvatarPreset(id: string): AvatarPreset | undefined {
  return AVATAR_PRESETS.find((preset) => preset.id === id);
}

export function listAvatarPresets(
  role: AvatarRole,
  gender: Gender,
): AvatarPreset[] {
  return AVATAR_PRESETS.filter(
    (preset) => preset.role === role && preset.gender === gender,
  );
}
