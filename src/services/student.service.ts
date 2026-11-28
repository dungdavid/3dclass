import "server-only";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { requireOwnedClass } from "@/services/class.service";
import {
  DEFAULT_STUDENT_PAGE_SIZE,
  type StudentInput,
  type StudentFilter,
} from "@/lib/validations/student";
import type { Student } from "@/generated/prisma/client";

export type PaginatedStudents = {
  students: Student[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export async function listStudents(
  classId: string,
  teacherId: string,
  filter: StudentFilter = {},
  page = 1,
  pageSize = DEFAULT_STUDENT_PAGE_SIZE,
): Promise<PaginatedStudents> {
  await requireOwnedClass(classId, teacherId);

  const where = {
    classId,
    gender: filter.gender,
    fullName: filter.search
      ? { contains: filter.search, mode: "insensitive" as const }
      : undefined,
  };

  const total = await prisma.student.count({ where });
  const totalPages = Math.max(Math.ceil(total / pageSize), 1);
  const currentPage = Math.min(Math.max(page, 1), totalPages);

  const students = await prisma.student.findMany({
    where,
    orderBy: { fullName: "asc" },
    skip: (currentPage - 1) * pageSize,
    take: pageSize,
  });

  return { students, total, page: currentPage, pageSize, totalPages };
}

export async function countStudents(
  classId: string,
  teacherId: string,
): Promise<number> {
  await requireOwnedClass(classId, teacherId);
  return prisma.student.count({ where: { classId } });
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
