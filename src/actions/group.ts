"use server";

import { revalidatePath } from "next/cache";
import { groupCountInputSchema } from "@/lib/validations/group";
import { shuffleGroups } from "@/services/group.service";
import { requireCurrentTeacher } from "@/lib/session";
import { AppError } from "@/lib/errors";
import {
  type ActionState,
  initialActionState,
  zodFieldErrors,
} from "@/lib/action-state";

export async function shuffleGroupsAction(
  classId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = groupCountInputSchema.safeParse({
    groupCount: Number(formData.get("groupCount")),
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    const teacher = await requireCurrentTeacher();
    await shuffleGroups(classId, teacher.id, parsed.data.groupCount);
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Chia nhóm thất bại" };
  }

  revalidatePath(`/lop-hoc/${classId}/chia-nhom`);
  return { status: "success", message: "Đã chia nhóm" };
}

export { initialActionState };
