"use server";

import { revalidatePath } from "next/cache";
import { layoutInputSchema } from "@/lib/validations/layout";
import { updateLayout } from "@/services/layout.service";
import { requireCurrentTeacher } from "@/lib/session";
import { AppError } from "@/lib/errors";
import {
  type ActionState,
  initialActionState,
  zodFieldErrors,
} from "@/lib/action-state";

export async function updateLayoutAction(
  classId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const gapsRaw = formData.get("gaps");
  let gaps: unknown = [];
  if (typeof gapsRaw === "string" && gapsRaw.length > 0) {
    try {
      gaps = JSON.parse(gapsRaw);
    } catch {
      return { status: "error", message: "Dữ liệu ô trống không hợp lệ" };
    }
  }

  const parsed = layoutInputSchema.safeParse({
    rows: Number(formData.get("rows")),
    columns: Number(formData.get("columns")),
    defaultCapacity: Number(formData.get("defaultCapacity")),
    gaps,
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    const teacher = await requireCurrentTeacher();
    await updateLayout(classId, teacher.id, parsed.data);
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Cập nhật sơ đồ lớp học thất bại" };
  }

  revalidatePath(`/lop-hoc/${classId}/cho-ngoi`);
  return { status: "success", message: "Đã cập nhật sơ đồ lớp học" };
}

export { initialActionState };
