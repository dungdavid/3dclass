import { describe, expect, it, vi, beforeEach } from "vitest";

type FakeStudent = { id: string; classId: string };
type FakeSeat = { id: string; layoutId: string; capacity: number };
type FakeAssignment = { studentId: string; seatId: string };

const classFindUnique = vi.fn();

let students: FakeStudent[] = [];
let seats: FakeSeat[] = [];
let layout: { id: string; classId: string } | null = null;
let assignments: FakeAssignment[] = [];

const tx = {
  student: {
    findMany: async ({ where }: { where: { id: { in: string[] } } }) =>
      students.filter((s) => where.id.in.includes(s.id)),
  },
  classroomLayout: {
    findUnique: async () => layout,
  },
  seat: {
    findMany: async ({ where }: { where: { id: { in: string[] } } }) =>
      seats.filter((s) => where.id.in.includes(s.id)),
    findUniqueOrThrow: async ({ where }: { where: { id: string } }) => {
      const seat = seats.find((s) => s.id === where.id);
      if (!seat) throw new Error("seat not found");
      return seat;
    },
  },
  studentSeat: {
    deleteMany: async ({
      where,
    }: {
      where: { studentId: { in: string[] } };
    }) => {
      assignments = assignments.filter(
        (a) => !where.studentId.in.includes(a.studentId),
      );
    },
    count: async ({ where }: { where: { seatId: string } }) =>
      assignments.filter((a) => a.seatId === where.seatId).length,
    create: async ({ data }: { data: FakeAssignment }) => {
      assignments.push(data);
      return data;
    },
  },
};

vi.mock("@/lib/prisma", () => ({
  prisma: {
    class: { findUnique: (...args: unknown[]) => classFindUnique(...args) },
    $transaction: async (callback: (tx: unknown) => Promise<unknown>) =>
      callback(tx),
  },
}));

const { commitSeatChanges } = await import("@/services/seat.service");
const { AppError } = await import("@/lib/errors");

const TEACHER_A = "teacher-a";
const CLASS_ID = "class-1";

beforeEach(() => {
  classFindUnique.mockReset();
  classFindUnique.mockResolvedValue({ id: CLASS_ID, teacherId: TEACHER_A });
  students = [
    { id: "s1", classId: CLASS_ID },
    { id: "s2", classId: CLASS_ID },
    { id: "s3", classId: CLASS_ID },
  ];
  seats = [
    { id: "seat-1", layoutId: "layout-1", capacity: 1 },
    { id: "seat-2", layoutId: "layout-1", capacity: 2 },
  ];
  layout = { id: "layout-1", classId: CLASS_ID };
  assignments = [];
});

describe("commitSeatChanges", () => {
  it("assigns a student to an empty seat", async () => {
    await commitSeatChanges(CLASS_ID, TEACHER_A, [
      { studentId: "s1", seatId: "seat-1" },
    ]);
    expect(assignments).toEqual([{ studentId: "s1", seatId: "seat-1" }]);
  });

  it("swaps two students between two seats in one commit", async () => {
    assignments = [
      { studentId: "s1", seatId: "seat-1" },
      { studentId: "s2", seatId: "seat-2" },
    ];
    await commitSeatChanges(CLASS_ID, TEACHER_A, [
      { studentId: "s1", seatId: "seat-2" },
      { studentId: "s2", seatId: "seat-1" },
    ]);
    expect(assignments).toContainEqual({ studentId: "s1", seatId: "seat-2" });
    expect(assignments).toContainEqual({ studentId: "s2", seatId: "seat-1" });
    expect(assignments).toHaveLength(2);
  });

  it("unassigns a student when seatId is null", async () => {
    assignments = [{ studentId: "s1", seatId: "seat-1" }];
    await commitSeatChanges(CLASS_ID, TEACHER_A, [
      { studentId: "s1", seatId: null },
    ]);
    expect(assignments).toEqual([]);
  });

  it("rejects assigning a student to a seat that is already at capacity", async () => {
    assignments = [{ studentId: "s2", seatId: "seat-1" }]; // seat-1 capacity is 1
    await expect(
      commitSeatChanges(CLASS_ID, TEACHER_A, [
        { studentId: "s1", seatId: "seat-1" },
      ]),
    ).rejects.toThrow(AppError);
    // nothing should have been persisted
    expect(assignments).toEqual([{ studentId: "s2", seatId: "seat-1" }]);
  });

  it("allows a second student at a 2-capacity seat", async () => {
    assignments = [{ studentId: "s2", seatId: "seat-2" }];
    await commitSeatChanges(CLASS_ID, TEACHER_A, [
      { studentId: "s1", seatId: "seat-2" },
    ]);
    expect(assignments).toHaveLength(2);
  });

  it("rejects a seat that does not belong to the class's layout", async () => {
    seats.push({ id: "foreign-seat", layoutId: "other-layout", capacity: 2 });
    await expect(
      commitSeatChanges(CLASS_ID, TEACHER_A, [
        { studentId: "s1", seatId: "foreign-seat" },
      ]),
    ).rejects.toThrow(AppError);
  });

  it("rejects a student that does not belong to the class", async () => {
    await expect(
      commitSeatChanges(CLASS_ID, TEACHER_A, [
        { studentId: "student-from-other-class", seatId: "seat-1" },
      ]),
    ).rejects.toThrow(AppError);
  });
});
