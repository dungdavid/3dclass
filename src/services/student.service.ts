import "server-only";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { requireOwnedClass } from "@/services/class.service";
import type { StudentInput, StudentFilter } from "@/lib/validations/student";
import type { Student } from "@/generated/prisma/client";

export async function listStudents(
  classId: string,
  teacherId: string,
  filter: StudentFilter = {},
): Promise<Student[]> {
  await requireOwnedClass(classId, teacherId);

  return prisma.student.findMany({
    where: {
      classId,
      gender: filter.gender,
      fullName: filter.search
        ? { contains: filter.search, mode: "insensitive" }
        : undefined,
    },
    orderBy: { fullName: "asc" },
  });
}

/** Ném AppError NOT_FOUND nếu học sinh không tồn tại hoặc lớp không thuộc giáo viên này. */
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

export async function createStudent(
  classId: string,
  teacherId: string,
  input: StudentInput,
): Promise<Student> {
  await requireOwnedClass(classId, teacherId);
  return prisma.student.create({ data: { ...input, classId } });
}

export async function updateStudent(
  studentId: string,
  teacherId: string,
  input: StudentInput,
): Promise<Student> {
  await requireOwnedStudent(studentId, teacherId);
  return prisma.student.update({ where: { id: studentId }, data: input });
}

export async function deleteStudent(
  studentId: string,
  teacherId: string,
): Promise<void> {
  await requireOwnedStudent(studentId, teacherId);
  await prisma.student.delete({ where: { id: studentId } });
}
