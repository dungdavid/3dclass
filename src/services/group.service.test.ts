import { describe, expect, it, vi, beforeEach } from "vitest";

type FakeStudent = { id: string; classId: string };

const classFindUnique = vi.fn();
const studentFindMany = vi.fn();

let createdGroups: Array<{
  id: string;
  classId: string;
  groupIndex: number;
  name: string;
}> = [];
let members: Array<{ studentId: string; groupId: string }> = [];

const tx = {
  groupMember: {
    deleteMany: async () => {
      members = [];
    },
    createMany: async ({
      data,
    }: {
      data: Array<{ studentId: string; groupId: string }>;
    }) => {
      members.push(...data);
    },
  },
  studentGroup: {
    deleteMany: async () => {
      createdGroups = [];
    },
    create: async ({
      data,
    }: {
      data: { classId: string; groupIndex: number; name: string };
    }) => {
      const group = { id: `group-${data.groupIndex}`, ...data };
      createdGroups.push(group);
      return group;
    },
    findMany: async () =>
      createdGroups.map((g) => ({
        ...g,
        members: members
          .filter((m) => m.groupId === g.id)
          .map((m) => ({ studentId: m.studentId })),
      })),
  },
};

vi.mock("@/lib/prisma", () => ({
  prisma: {
    class: { findUnique: (...args: unknown[]) => classFindUnique(...args) },
    student: { findMany: (...args: unknown[]) => studentFindMany(...args) },
    $transaction: async (callback: (tx: unknown) => Promise<unknown>) =>
      callback(tx),
  },
}));

const { shuffleGroups } = await import("@/services/group.service");
const { AppError } = await import("@/lib/errors");

const TEACHER_A = "teacher-a";
const CLASS_ID = "class-1";

function makeStudents(count: number): FakeStudent[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `student-${i}`,
    classId: CLASS_ID,
  }));
}

beforeEach(() => {
  classFindUnique.mockReset();
  studentFindMany.mockReset();
  classFindUnique.mockResolvedValue({ id: CLASS_ID, teacherId: TEACHER_A });
  createdGroups = [];
  members = [];
});

describe("shuffleGroups", () => {
  it("rejects an invalid (non-positive) group count", async () => {
    studentFindMany.mockResolvedValue(makeStudents(10));
    await expect(shuffleGroups(CLASS_ID, TEACHER_A, 0)).rejects.toThrow(
      AppError,
    );
  });

  it("rejects when the class has no students", async () => {
    studentFindMany.mockResolvedValue([]);
    await expect(shuffleGroups(CLASS_ID, TEACHER_A, 3)).rejects.toThrow(
      AppError,
    );
  });

  it("rejects when the group count exceeds the number of students", async () => {
    studentFindMany.mockResolvedValue(makeStudents(2));
    await expect(shuffleGroups(CLASS_ID, TEACHER_A, 3)).rejects.toThrow(
      AppError,
    );
  });

  it("assigns every student to exactly one group with no duplicates", async () => {
    const students = makeStudents(40);
    studentFindMany.mockResolvedValue(students);

    const groups = await shuffleGroups(CLASS_ID, TEACHER_A, 5);

    const allStudentIds = groups.flatMap((g) =>
      g.members.map((m) => m.studentId),
    );
    expect(allStudentIds).toHaveLength(40);
    expect(new Set(allStudentIds).size).toBe(40);
    expect(groups).toHaveLength(5);
    for (const group of groups) {
      expect(group.members).toHaveLength(8);
    }
  });
});
