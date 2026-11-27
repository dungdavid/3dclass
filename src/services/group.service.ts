import "server-only";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { requireOwnedClass } from "@/services/class.service";
import { distributeIntoGroups } from "@/lib/group-algorithm";
import type {
  Student,
  StudentGroup,
  GroupMember,
} from "@/generated/prisma/client";

export type GroupWithMembers = StudentGroup & {
  members: Array<GroupMember & { student: Student }>;
};

export async function getGroups(
  classId: string,
  teacherId: string,
): Promise<GroupWithMembers[]> {
  await requireOwnedClass(classId, teacherId);
  return prisma.studentGroup.findMany({
    where: { classId },
    include: { members: { include: { student: true } } },
    orderBy: { groupIndex: "asc" },
  });
}

/**
 * Chia lại nhóm: xóa toàn bộ StudentGroup/GroupMember cũ của lớp và tạo bộ
 * mới trong 1 transaction. Không đụng đến Seat/StudentSeat — chia nhóm độc
 * lập hoàn toàn với sơ đồ chỗ ngồi.
 */
export async function shuffleGroups(
  classId: string,
  teacherId: string,
  groupCount: number,
): Promise<GroupWithMembers[]> {
  await requireOwnedClass(classId, teacherId);

  if (!Number.isInteger(groupCount) || groupCount < 1) {
    throw new AppError("VALIDATION", "Số nhóm phải là số nguyên lớn hơn 0");
  }

  const students = await prisma.student.findMany({ where: { classId } });
  if (students.length === 0) {
    throw new AppError(
      "BUSINESS_RULE",
      "Lớp học chưa có học sinh để chia nhóm",
    );
  }
  if (groupCount > students.length) {
    throw new AppError(
      "VALIDATION",
      "Số nhóm không được nhiều hơn số học sinh trong lớp",
    );
  }

  const distributed = distributeIntoGroups(students, groupCount);

  return prisma.$transaction(async (tx) => {
    await tx.groupMember.deleteMany({ where: { student: { classId } } });
    await tx.studentGroup.deleteMany({ where: { classId } });

    const createdGroups: StudentGroup[] = [];
    for (let groupIndex = 0; groupIndex < groupCount; groupIndex += 1) {
      const group = await tx.studentGroup.create({
        data: { classId, groupIndex, name: `Nhóm ${groupIndex + 1}` },
      });
      createdGroups.push(group);
    }

    for (
      let groupIndex = 0;
      groupIndex < createdGroups.length;
      groupIndex += 1
    ) {
      const group = createdGroups[groupIndex];
      const members = distributed[groupIndex];
      if (!group || !members || members.length === 0) continue;
      await tx.groupMember.createMany({
        data: members.map((student) => ({
          studentId: student.id,
          groupId: group.id,
        })),
      });
    }

    return tx.studentGroup.findMany({
      where: { classId },
      include: { members: { include: { student: true } } },
      orderBy: { groupIndex: "asc" },
    });
  });
}
