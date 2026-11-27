import "server-only";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { requireOwnedClass } from "@/services/class.service";
import type { SeatChangeInput } from "@/lib/validations/seat";
import type { LayoutWithSeats } from "@/services/layout.service";
import type { Student, StudentSeat } from "@/generated/prisma/client";

export type SeatingOverview = {
  layout: LayoutWithSeats | null;
  students: Student[];
  assignments: StudentSeat[];
};

export async function getSeatingOverview(
  classId: string,
  teacherId: string,
): Promise<SeatingOverview> {
  await requireOwnedClass(classId, teacherId);

  const [layout, students, assignments] = await Promise.all([
    prisma.classroomLayout.findUnique({
      where: { classId },
      include: { seats: true },
    }),
    prisma.student.findMany({
      where: { classId },
      orderBy: { fullName: "asc" },
    }),
    prisma.studentSeat.findMany({
      where: { student: { classId } },
    }),
  ]);

  return { layout, students, assignments };
}

/**
 * Áp dụng một loạt thay đổi chỗ ngồi (gán/chuyển/hoán đổi/bỏ gán) trong 1
 * transaction duy nhất. `seatId: null` nghĩa là bỏ gán (học sinh về trạng
 * thái chưa có chỗ). Mọi assignment hiện tại của các học sinh trong `changes`
 * bị xóa trước, rồi mới tạo lại — nhờ vậy hoán đổi 2 học sinh cho nhau không
 * bị chặn nhầm bởi capacity của chính họ.
 */
export async function commitSeatChanges(
  classId: string,
  teacherId: string,
  changes: SeatChangeInput[],
): Promise<void> {
  await requireOwnedClass(classId, teacherId);

  await prisma.$transaction(async (tx) => {
    const studentIds = changes.map((change) => change.studentId);
    const students = await tx.student.findMany({
      where: { id: { in: studentIds } },
    });
    if (
      students.length !== new Set(studentIds).size ||
      students.some((student) => student.classId !== classId)
    ) {
      throw new AppError("VALIDATION", "Danh sách học sinh không hợp lệ");
    }

    const seatIds = changes
      .map((change) => change.seatId)
      .filter((id): id is string => id !== null);

    if (seatIds.length > 0) {
      const layout = await tx.classroomLayout.findUnique({
        where: { classId },
      });
      if (!layout) {
        throw new AppError("VALIDATION", "Lớp học chưa có sơ đồ chỗ ngồi");
      }
      const seats = await tx.seat.findMany({ where: { id: { in: seatIds } } });
      if (
        seats.length !== new Set(seatIds).size ||
        seats.some((seat) => seat.layoutId !== layout.id)
      ) {
        throw new AppError("VALIDATION", "Có chỗ ngồi không hợp lệ");
      }
    }

    await tx.studentSeat.deleteMany({
      where: { studentId: { in: studentIds } },
    });

    for (const change of changes) {
      if (change.seatId === null) continue;

      const seat = await tx.seat.findUniqueOrThrow({
        where: { id: change.seatId },
      });
      const occupantCount = await tx.studentSeat.count({
        where: { seatId: change.seatId },
      });
      if (occupantCount >= seat.capacity) {
        throw new AppError(
          "BUSINESS_RULE",
          `Bàn đã đủ chỗ (tối đa ${seat.capacity} học sinh)`,
        );
      }

      await tx.studentSeat.create({
        data: { studentId: change.studentId, seatId: change.seatId },
      });
    }
  });
}
