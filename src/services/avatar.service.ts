import "server-only";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { findAvatarPreset } from "@/lib/avatar-presets";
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

export async function setStudentAvatar(
  studentId: string,
  teacherId: string,
  avatarId: string,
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
    data: { avatarId },
  });
}

export async function setTeacherAvatar(
  teacherId: string,
  avatarId: string,
): Promise<Teacher> {
  const preset = findAvatarPreset(avatarId);
  if (!preset || preset.role !== "TEACHER") {
    throw new AppError("VALIDATION", "Nhân vật không hợp lệ cho giáo viên");
  }

  return prisma.teacher.update({
    where: { id: teacherId },
    data: { avatarId },
  });
}
