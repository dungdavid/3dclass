import "server-only";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import type { ClassInput } from "@/lib/validations/class";
import type { Class } from "@/generated/prisma/client";

export function listClasses(teacherId: string): Promise<Class[]> {
  return prisma.class.findMany({
    where: { teacherId },
    orderBy: { createdAt: "desc" },
  });
}

/** Ném AppError NOT_FOUND nếu lớp không tồn tại hoặc không thuộc giáo viên này. */
export async function requireOwnedClass(
  classId: string,
  teacherId: string,
): Promise<Class> {
  const classroom = await prisma.class.findUnique({ where: { id: classId } });
  if (!classroom || classroom.teacherId !== teacherId) {
    throw new AppError("NOT_FOUND", "Không tìm thấy lớp học");
  }
  return classroom;
}

export function createClass(
  teacherId: string,
  input: ClassInput,
): Promise<Class> {
  return prisma.class.create({
    data: { ...input, teacherId },
  });
}

export async function updateClass(
  classId: string,
  teacherId: string,
  input: ClassInput,
): Promise<Class> {
  await requireOwnedClass(classId, teacherId);
  return prisma.class.update({ where: { id: classId }, data: input });
}

export async function deleteClass(
  classId: string,
  teacherId: string,
): Promise<void> {
  await requireOwnedClass(classId, teacherId);
  await prisma.class.delete({ where: { id: classId } });
}
