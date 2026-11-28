"use server";

import { revalidatePath } from "next/cache";
import { avatarInputSchema } from "@/lib/validations/avatar";
import { setStudentAvatar, setTeacherAvatar } from "@/services/avatar.service";
import { requireCurrentTeacher } from "@/lib/session";
import { AppError } from "@/lib/errors";
import { type ActionState, zodFieldErrors } from "@/lib/action-state";

export async function setStudentAvatarAction(
  classId: string,
  studentId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = avatarInputSchema.safeParse({
    avatarId: formData.get("avatarId"),
    outfitColor: formData.get("outfitColor") ?? undefined,
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    const teacher = await requireCurrentTeacher();
    await setStudentAvatar(
      studentId,
      teacher.id,
      parsed.data.avatarId,
      parsed.data.outfitColor,
    );
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Cập nhật nhân vật thất bại" };
  }

  revalidatePath(`/lop-hoc/${classId}/hoc-sinh`);
  return { status: "success", message: "Đã cập nhật nhân vật" };
}

export async function setTeacherAvatarAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = avatarInputSchema.safeParse({
    avatarId: formData.get("avatarId"),
    outfitColor: formData.get("outfitColor") ?? undefined,
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    const teacher = await requireCurrentTeacher();
    await setTeacherAvatar(
      teacher.id,
      parsed.data.avatarId,
      parsed.data.outfitColor,
    );
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Cập nhật nhân vật thất bại" };
  }

  revalidatePath("/", "layout");
  return { status: "success", message: "Đã cập nhật nhân vật" };
}
