import { describe, expect, it } from "vitest";
import { unassignedStudentPosition } from "@/components/scene3d/layout-geometry";

describe("unassignedStudentPosition", () => {
  it("does not throw and centers a single student at x=0", () => {
    const [x, y, z] = unassignedStudentPosition(0, 1, 12);
    expect(x).toBe(0);
    expect(y).toBe(0);
    expect(z).toBe(0);
  });

  it("keeps every student in one row when they all fit within roomWidth", () => {
    const total = 5;
    const positions = Array.from({ length: total }, (_, i) =>
      unassignedStudentPosition(i, total, 12),
    );
    expect(positions.every(([, , z]) => z === 0)).toBe(true);
  });

  it("wraps into a second row when students exceed one row's capacity", () => {
    const total = 30;
    const roomWidth = 12; // fits 12 / 0.6 = 20 per row -> row capacity should cap below 30
    const positions = Array.from({ length: total }, (_, i) =>
      unassignedStudentPosition(i, total, roomWidth),
    );
    const rowZValues = new Set(positions.map(([, , z]) => z));
    expect(rowZValues.size).toBeGreaterThan(1);
  });

  it("never produces two students at the exact same (x, z) for 30 students in a narrow room", () => {
    const total = 30;
    const roomWidth = 6;
    const positions = Array.from({ length: total }, (_, i) =>
      unassignedStudentPosition(i, total, roomWidth),
    );
    const keys = new Set(
      positions.map(([x, , z]) => `${x.toFixed(3)},${z.toFixed(3)}`),
    );
    expect(keys.size).toBe(total);
  });
});
