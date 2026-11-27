import { describe, expect, it } from "vitest";
import { distributeIntoGroups, shuffleArray } from "@/lib/group-algorithm";

describe("shuffleArray", () => {
  it("does not mutate the original array", () => {
    const original = [1, 2, 3, 4, 5];
    const copy = [...original];
    shuffleArray(original);
    expect(original).toEqual(copy);
  });

  it("keeps the same elements, possibly reordered", () => {
    const original = [1, 2, 3, 4, 5];
    const result = shuffleArray(original);
    expect(result.slice().sort()).toEqual(original.slice().sort());
  });
});

describe("distributeIntoGroups", () => {
  it("places every item into exactly one group", () => {
    const students = Array.from({ length: 40 }, (_, i) => `student-${i}`);
    const groups = distributeIntoGroups(students, 5);

    const allAssigned = groups.flat();
    expect(allAssigned).toHaveLength(students.length);
    expect(new Set(allAssigned).size).toBe(students.length);
    for (const student of students) {
      expect(allAssigned).toContain(student);
    }
  });

  it("creates exactly groupCount groups", () => {
    const students = Array.from({ length: 40 }, (_, i) => `student-${i}`);
    const groups = distributeIntoGroups(students, 5);
    expect(groups).toHaveLength(5);
  });

  it("40 students into 5 groups gives 8 per group", () => {
    const students = Array.from({ length: 40 }, (_, i) => `student-${i}`);
    const groups = distributeIntoGroups(students, 5);
    for (const group of groups) {
      expect(group).toHaveLength(8);
    }
  });

  it("38 students into 5 groups gives sizes differing by at most 1 (7 or 8)", () => {
    const students = Array.from({ length: 38 }, (_, i) => `student-${i}`);
    const groups = distributeIntoGroups(students, 5);
    const sizes = groups.map((g) => g.length);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
    expect(sizes.every((size) => size === 7 || size === 8)).toBe(true);
    expect(sizes.reduce((a, b) => a + b, 0)).toBe(38);
  });

  it("rejects a group count of 0 or less", () => {
    expect(() => distributeIntoGroups([1, 2, 3], 0)).toThrow();
    expect(() => distributeIntoGroups([1, 2, 3], -1)).toThrow();
  });

  it("rejects a non-integer group count", () => {
    expect(() => distributeIntoGroups([1, 2, 3], 1.5)).toThrow();
  });
});
