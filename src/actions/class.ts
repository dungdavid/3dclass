"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { classInputSchema } from "@/lib/validations/class";
import { createClass, updateClass, deleteClass } from "@/services/class.service";
import { requireCurrentTeacher } from "@/lib/session";
import { AppError } from "@/lib/errors";
import {
  type ActionState,
  initialActionState,
  zodFieldErrors,
} from "@/lib/action-state";

function parseClassForm(formData: FormData) {
  return classInputSchema.safeParse({
    name: formData.get("name"),
    grade: formData.get("grade"),
    schoolYear: formData.get("schoolYear"),
    description: formData.get("description"),
  });
}

export async function createClassAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseClassForm(formData);
  if (!parsed.success) {
    return { status: "error", fieldErrors: zodFieldErrors(parsed.error) };
  }

  let classId: string;
  try {
    const teacher = await requireCurrentTeacher();
    const created = await createClass(teacher.id, parsed.data);
    classId = created.id;
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Tạo lớp học thất bại, vui lòng thử lại" };
  }

  revalidatePath("/lop-hoc");
  redirect(`/lop-hoc/${classId}`);
}

export async function updateClassAction(
  classId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseClassForm(formData);
  if (!parsed.success) {
    return { status: "error", fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    const teacher = await requireCurrentTeacher();
    await updateClass(classId, teacher.id, parsed.data);
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Cập nhật lớp học thất bại" };
  }

  revalidatePath("/lop-hoc");
  revalidatePath(`/lop-hoc/${classId}`);
  return { status: "success", message: "Đã lưu thay đổi" };
}

export async function deleteClassAction(classId: string): Promise<ActionState> {
  try {
    const teacher = await requireCurrentTeacher();
    await deleteClass(classId, teacher.id);
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Xóa lớp học thất bại" };
  }

  revalidatePath("/lop-hoc");
  redirect("/lop-hoc");
}

export { initialActionState };
