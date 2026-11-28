import type { Gender } from "@/generated/prisma/client";

export type SceneStudent = {
  id: string;
  fullName: string;
  gender: Gender;
  avatarId: string;
  outfitColor: string | null;
  seatId: string | null;
  groupIndex: number | null;
};

export type SceneSeat = {
  id: string;
  row: number;
  column: number;
  capacity: number;
};

export type SceneData = {
  classId: string;
  teacherName: string;
  teacherAvatarId: string;
  teacherOutfitColor: string | null;
  rows: number;
  columns: number;
  seats: SceneSeat[];
  students: SceneStudent[];
};
