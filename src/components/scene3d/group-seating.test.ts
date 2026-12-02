import { describe, expect, it } from "vitest";
import { clusterStudentsByGroup } from "@/components/scene3d/group-seating";

type TestStudent = { id: string; groupIndex: number | null };
type TestSeat = { id: string; capacity: number; row: number; column: number };

describe("clusterStudentsByGroup", () => {
  it("excludes students with no group from the returned map", () => {
    const students: TestStudent[] = [
      { id: "s1", groupIndex: 0 },
      { id: "s2", groupIndex: null },
    ];
    const seats: TestSeat[] = [
      { id: "seat-a", capacity: 1, row: 0, column: 0 },
      { id: "seat-b", capacity: 1, row: 0, column: 1 },
    ];
    const result = clusterStudentsByGroup(students, seats);
    expect(result.has("s1")).toBe(true);
    expect(result.has("s2")).toBe(false);
  });

  it("clusters same-group students into the same column-major zone", () => {
    const students: TestStudent[] = [
      { id: "g0-a", groupIndex: 0 },
      { id: "g0-b", groupIndex: 0 },
      { id: "g1-a", groupIndex: 1 },
      { id: "g1-b", groupIndex: 1 },
    ];
    const seats: TestSeat[] = [
      { id: "col0-row0", capacity: 1, row: 0, column: 0 },
      { id: "col0-row1", capacity: 1, row: 1, column: 0 },
      { id: "col1-row0", capacity: 1, row: 0, column: 1 },
      { id: "col1-row1", capacity: 1, row: 1, column: 1 },
    ];
    const result = clusterStudentsByGroup(students, seats);
    expect(result.get("g0-a")).toBe("col0-row0");
    expect(result.get("g0-b")).toBe("col0-row1");
    expect(result.get("g1-a")).toBe("col1-row0");
    expect(result.get("g1-b")).toBe("col1-row1");
  });

  it("respects seat capacity before moving to the next seat", () => {
    const students: TestStudent[] = [
      { id: "s1", groupIndex: 0 },
      { id: "s2", groupIndex: 0 },
      { id: "s3", groupIndex: 0 },
    ];
    const seats: TestSeat[] = [
      { id: "double-desk", capacity: 2, row: 0, column: 0 },
      { id: "single-desk", capacity: 1, row: 0, column: 1 },
    ];
    const result = clusterStudentsByGroup(students, seats);
    expect(result.get("s1")).toBe("double-desk");
    expect(result.get("s2")).toBe("double-desk");
    expect(result.get("s3")).toBe("single-desk");
  });

  it("leaves excess grouped students unmapped when seats run out", () => {
    const students: TestStudent[] = [
      { id: "s1", groupIndex: 0 },
      { id: "s2", groupIndex: 0 },
    ];
    const seats: TestSeat[] = [
      { id: "only-desk", capacity: 1, row: 0, column: 0 },
    ];
    const result = clusterStudentsByGroup(students, seats);
    expect(result.size).toBe(1);
    expect(result.get("s1")).toBe("only-desk");
    expect(result.has("s2")).toBe(false);
  });

  it("spreads students out evenly across spare seats instead of packing them", () => {
    const students: TestStudent[] = [
      { id: "s1", groupIndex: 0 },
      { id: "s2", groupIndex: 0 },
    ];
    // 4 slots for 2 students — twice the capacity needed.
    const seats: TestSeat[] = [
      { id: "col0-row0", capacity: 1, row: 0, column: 0 },
      { id: "col0-row1", capacity: 1, row: 1, column: 0 },
      { id: "col1-row0", capacity: 1, row: 0, column: 1 },
      { id: "col1-row1", capacity: 1, row: 1, column: 1 },
    ];
    const result = clusterStudentsByGroup(students, seats);
    // Skips a slot between them instead of sitting shoulder-to-shoulder.
    expect(result.get("s1")).toBe("col0-row0");
    expect(result.get("s2")).toBe("col1-row0");
  });

  it("packs tightly (no gaps) when there is no spare capacity", () => {
    const students: TestStudent[] = [
      { id: "s1", groupIndex: 0 },
      { id: "s2", groupIndex: 0 },
    ];
    const seats: TestSeat[] = [
      { id: "col0-row0", capacity: 1, row: 0, column: 0 },
      { id: "col1-row0", capacity: 1, row: 0, column: 1 },
    ];
    const result = clusterStudentsByGroup(students, seats);
    expect(result.get("s1")).toBe("col0-row0");
    expect(result.get("s2")).toBe("col1-row0");
  });
});
