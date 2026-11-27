import { describe, expect, it, vi, beforeEach } from "vitest";

const findUnique = vi.fn();
const create = vi.fn();
const update = vi.fn();
const del = vi.fn();
const findMany = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    class: {
      findUnique: (...args: unknown[]) => findUnique(...args),
      findMany: (...args: unknown[]) => findMany(...args),
      create: (...args: unknown[]) => create(...args),
      update: (...args: unknown[]) => update(...args),
      delete: (...args: unknown[]) => del(...args),
    },
  },
}));

const { requireOwnedClass, updateClass, deleteClass, listClasses } =
  await import("@/services/class.service");
const { AppError } = await import("@/lib/errors");

const TEACHER_A = "teacher-a";
const TEACHER_B = "teacher-b";

beforeEach(() => {
  findUnique.mockReset();
  create.mockReset();
  update.mockReset();
  del.mockReset();
  findMany.mockReset();
});

describe("requireOwnedClass", () => {
  it("returns the class when it belongs to the teacher", async () => {
    findUnique.mockResolvedValue({ id: "class-1", teacherId: TEACHER_A });
    const result = await requireOwnedClass("class-1", TEACHER_A);
    expect(result.id).toBe("class-1");
  });

  it("throws NOT_FOUND when the class belongs to another teacher", async () => {
    findUnique.mockResolvedValue({ id: "class-1", teacherId: TEACHER_B });
    await expect(requireOwnedClass("class-1", TEACHER_A)).rejects.toThrow(
      AppError,
    );
  });

  it("throws NOT_FOUND when the class does not exist", async () => {
    findUnique.mockResolvedValue(null);
    await expect(requireOwnedClass("missing", TEACHER_A)).rejects.toThrow(
      AppError,
    );
  });
});

describe("updateClass / deleteClass authorization", () => {
  it("prevents updating a class owned by another teacher", async () => {
    findUnique.mockResolvedValue({ id: "class-1", teacherId: TEACHER_B });
    await expect(
      updateClass("class-1", TEACHER_A, {
        name: "Lớp 6A1",
        grade: "GRADE_6",
        schoolYear: "2026-2027",
      }),
    ).rejects.toThrow(AppError);
    expect(update).not.toHaveBeenCalled();
  });

  it("prevents deleting a class owned by another teacher", async () => {
    findUnique.mockResolvedValue({ id: "class-1", teacherId: TEACHER_B });
    await expect(deleteClass("class-1", TEACHER_A)).rejects.toThrow(AppError);
    expect(del).not.toHaveBeenCalled();
  });
});

describe("listClasses", () => {
  it("scopes the query to the given teacher", async () => {
    findMany.mockResolvedValue([]);
    await listClasses(TEACHER_A);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { teacherId: TEACHER_A } }),
    );
  });
});
