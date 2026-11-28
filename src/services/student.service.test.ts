import { describe, expect, it, vi, beforeEach } from "vitest";

const classFindUnique = vi.fn();
const studentFindUnique = vi.fn();
const studentFindMany = vi.fn();
const studentCount = vi.fn();
const studentCreate = vi.fn();
const studentUpdate = vi.fn();
const studentDelete = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    class: {
      findUnique: (...args: unknown[]) => classFindUnique(...args),
    },
    student: {
      findUnique: (...args: unknown[]) => studentFindUnique(...args),
      findMany: (...args: unknown[]) => studentFindMany(...args),
      count: (...args: unknown[]) => studentCount(...args),
      create: (...args: unknown[]) => studentCreate(...args),
      update: (...args: unknown[]) => studentUpdate(...args),
      delete: (...args: unknown[]) => studentDelete(...args),
    },
  },
}));

const { listStudents, createStudent, updateStudent, deleteStudent } =
  await import("@/services/student.service");
const { AppError } = await import("@/lib/errors");

const TEACHER_A = "teacher-a";
const TEACHER_B = "teacher-b";

beforeEach(() => {
  classFindUnique.mockReset();
  studentFindUnique.mockReset();
  studentFindMany.mockReset();
  studentCount.mockReset();
  studentCreate.mockReset();
  studentUpdate.mockReset();
  studentDelete.mockReset();
});

describe("listStudents", () => {
  it("rejects listing students for a class owned by another teacher", async () => {
    classFindUnique.mockResolvedValue({ id: "class-1", teacherId: TEACHER_B });
    await expect(listStudents("class-1", TEACHER_A)).rejects.toThrow(AppError);
    expect(studentFindMany).not.toHaveBeenCalled();
  });

  it("filters by gender when requested", async () => {
    classFindUnique.mockResolvedValue({ id: "class-1", teacherId: TEACHER_A });
    studentCount.mockResolvedValue(0);
    studentFindMany.mockResolvedValue([]);
    await listStudents("class-1", TEACHER_A, { gender: "FEMALE" });
    expect(studentFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          classId: "class-1",
          gender: "FEMALE",
        }),
      }),
    );
  });

  it("paginates results and reports total pages", async () => {
    classFindUnique.mockResolvedValue({ id: "class-1", teacherId: TEACHER_A });
    studentCount.mockResolvedValue(25);
    studentFindMany.mockResolvedValue([]);
    const result = await listStudents("class-1", TEACHER_A, {}, 2, 10);
    expect(studentFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 10, take: 10 }),
    );
    expect(result).toMatchObject({
      total: 25,
      page: 2,
      pageSize: 10,
      totalPages: 3,
    });
  });
});

describe("createStudent", () => {
  it("prevents adding a student to another teacher's class", async () => {
    classFindUnique.mockResolvedValue({ id: "class-1", teacherId: TEACHER_B });
    await expect(
      createStudent("class-1", TEACHER_A, {
        fullName: "Nguyễn Văn A",
        gender: "MALE",
        address: null,
        parentName: null,
        parentPhone: null,
      }),
    ).rejects.toThrow(AppError);
    expect(studentCreate).not.toHaveBeenCalled();
  });
});

describe("updateStudent / deleteStudent authorization", () => {
  it("prevents updating a student in another teacher's class", async () => {
    studentFindUnique.mockResolvedValue({
      id: "student-1",
      class: { teacherId: TEACHER_B },
    });
    await expect(
      updateStudent("student-1", TEACHER_A, {
        fullName: "Nguyễn Văn A",
        gender: "MALE",
        address: null,
        parentName: null,
        parentPhone: null,
      }),
    ).rejects.toThrow(AppError);
    expect(studentUpdate).not.toHaveBeenCalled();
  });

  it("prevents deleting a student in another teacher's class", async () => {
    studentFindUnique.mockResolvedValue({
      id: "student-1",
      class: { teacherId: TEACHER_B },
    });
    await expect(deleteStudent("student-1", TEACHER_A)).rejects.toThrow(
      AppError,
    );
    expect(studentDelete).not.toHaveBeenCalled();
  });
});
