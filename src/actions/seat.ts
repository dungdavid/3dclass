"use server";

import { revalidatePath } from "next/cache";
import { seatChangesInputSchema } from "@/lib/validations/seat";
import { commitSeatChanges } from "@/services/seat.service";
import { requireCurrentTeacher } from "@/lib/session";
import { AppError } from "@/lib/errors";
import { type ActionState } from "@/lib/action-state";

export async function commitSeatChangesAction(
  classId: string,
  changes: unknown,
): Promise<ActionState> {
  const parsed = seatChangesInputSchema.safeParse(changes);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Dữ liệu sắp xếp chỗ ngồi không hợp lệ",
    };
  }

  try {
    const teacher = await requireCurrentTeacher();
    await commitSeatChanges(classId, teacher.id, parsed.data);
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Lưu sơ đồ chỗ ngồi thất bại" };
  }

  revalidatePath(`/lop-hoc/${classId}/cho-ngoi`);
  revalidatePath(`/lop-hoc/${classId}/hoc-sinh`);
  return { status: "success", message: "Đã lưu sơ đồ chỗ ngồi" };
}
