import "server-only";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { findAvatarPreset } from "@/lib/avatar-presets";
import { isValidOutfitColor } from "@/lib/outfit-colors";
import type { Student, Teacher } from "@/generated/prisma/client";

async function requireOwnedStudent(
  studentId: string,
  teacherId: string,
): Promise<Student> {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { class: true },
  });
  if (!student || student.class.teacherId !== teacherId) {
    throw new AppError("NOT_FOUND", "Không tìm thấy học sinh");
  }
  return student;
}

/**
 * outfitColor: undefined = giữ nguyên màu đang lưu, "" = bỏ màu tùy chỉnh
 * (dùng lại màu mặc định của preset), chuỗi hex = đặt màu tùy chỉnh.
 */
function resolveOutfitColor(outfitColor: string | undefined): {
  outfitColor?: string | null;
} {
  if (outfitColor === undefined) return {};
  if (outfitColor === "") return { outfitColor: null };
  if (!isValidOutfitColor(outfitColor)) {
    throw new AppError("VALIDATION", "Màu không hợp lệ");
  }
  return { outfitColor };
}

export async function setStudentAvatar(
  studentId: string,
  teacherId: string,
  avatarId: string,
  outfitColor?: string,
): Promise<Student> {
  const student = await requireOwnedStudent(studentId, teacherId);

  const preset = findAvatarPreset(avatarId);
  if (
    !preset ||
    preset.role !== "STUDENT" ||
    preset.gender !== student.gender
  ) {
    throw new AppError("VALIDATION", "Nhân vật không hợp lệ cho học sinh này");
  }

  return prisma.student.update({
    where: { id: studentId },
    data: { avatarId, ...resolveOutfitColor(outfitColor) },
  });
}

export async function setTeacherAvatar(
  teacherId: string,
  avatarId: string,
  outfitColor?: string,
): Promise<Teacher> {
  const preset = findAvatarPreset(avatarId);
  if (!preset || preset.role !== "TEACHER") {
    throw new AppError("VALIDATION", "Nhân vật không hợp lệ cho giáo viên");
  }

  return prisma.teacher.update({
    where: { id: teacherId },
    data: { avatarId, ...resolveOutfitColor(outfitColor) },
  });
}
