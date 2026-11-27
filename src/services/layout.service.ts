import "server-only";
import { prisma } from "@/lib/prisma";
import { requireOwnedClass } from "@/services/class.service";
import type { LayoutInput } from "@/lib/validations/layout";
import type { ClassroomLayout, Seat, Prisma } from "@/generated/prisma/client";

export type LayoutConfiguration = {
  gaps: Array<{ row: number; column: number }>;
};

export type LayoutWithSeats = ClassroomLayout & { seats: Seat[] };

const DEFAULT_LAYOUT_INPUT: LayoutInput = {
  rows: 5,
  columns: 4,
  defaultCapacity: 2,
  gaps: [],
};

function isGap(
  row: number,
  column: number,
  gaps: Array<{ row: number; column: number }>,
): boolean {
  return gaps.some((gap) => gap.row === row && gap.column === column);
}

async function generateSeats(
  tx: Prisma.TransactionClient,
  layoutId: string,
  input: LayoutInput,
): Promise<void> {
  const seatsData: Array<{
    layoutId: string;
    row: number;
    column: number;
    capacity: number;
  }> = [];

  for (let row = 0; row < input.rows; row += 1) {
    for (let column = 0; column < input.columns; column += 1) {
      if (isGap(row, column, input.gaps)) continue;
      seatsData.push({
        layoutId,
        row,
        column,
        capacity: input.defaultCapacity,
      });
    }
  }

  if (seatsData.length > 0) {
    await tx.seat.createMany({ data: seatsData });
  }
}

export async function getOrCreateLayout(
  classId: string,
  teacherId: string,
): Promise<LayoutWithSeats> {
  await requireOwnedClass(classId, teacherId);

  const existing = await prisma.classroomLayout.findUnique({
    where: { classId },
    include: { seats: true },
  });
  if (existing) return existing;

  return prisma.$transaction(async (tx) => {
    const layout = await tx.classroomLayout.create({
      data: {
        classId,
        rows: DEFAULT_LAYOUT_INPUT.rows,
        columns: DEFAULT_LAYOUT_INPUT.columns,
        defaultCapacity: DEFAULT_LAYOUT_INPUT.defaultCapacity,
        configuration: { gaps: DEFAULT_LAYOUT_INPUT.gaps },
      },
    });
    await generateSeats(tx, layout.id, DEFAULT_LAYOUT_INPUT);
    const seats = await tx.seat.findMany({ where: { layoutId: layout.id } });
    return { ...layout, seats };
  });
}

/**
 * Thay đổi kích thước lưới sẽ xóa toàn bộ Seat cũ và sinh lại — StudentSeat
 * của các ô bị xóa cũng mất theo (onDelete: Cascade), học sinh đó trở thành
 * "chưa có chỗ ngồi". UI phải cảnh báo giáo viên trước khi gọi hàm này.
 */
export async function updateLayout(
  classId: string,
  teacherId: string,
  input: LayoutInput,
): Promise<LayoutWithSeats> {
  await requireOwnedClass(classId, teacherId);

  return prisma.$transaction(async (tx) => {
    const layout = await tx.classroomLayout.upsert({
      where: { classId },
      create: {
        classId,
        rows: input.rows,
        columns: input.columns,
        defaultCapacity: input.defaultCapacity,
        configuration: { gaps: input.gaps },
      },
      update: {
        rows: input.rows,
        columns: input.columns,
        defaultCapacity: input.defaultCapacity,
        configuration: { gaps: input.gaps },
      },
    });

    await tx.seat.deleteMany({ where: { layoutId: layout.id } });
    await generateSeats(tx, layout.id, input);

    const seats = await tx.seat.findMany({ where: { layoutId: layout.id } });
    return { ...layout, seats };
  });
}
