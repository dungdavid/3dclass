"use server";

import { revalidatePath } from "next/cache";
import { studentInputSchema } from "@/lib/validations/student";
import {
  createStudent,
  updateStudent,
  deleteStudent,
} from "@/services/student.service";
import { requireCurrentTeacher } from "@/lib/session";
import { AppError } from "@/lib/errors";
import { type ActionState, zodFieldErrors } from "@/lib/action-state";

function parseStudentForm(formData: FormData) {
  return studentInputSchema.safeParse({
    fullName: formData.get("fullName"),
    gender: formData.get("gender"),
    address: formData.get("address"),
    parentName: formData.get("parentName"),
    parentPhone: formData.get("parentPhone"),
  });
}

export async function createStudentAction(
  classId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseStudentForm(formData);
  if (!parsed.success) {
    return { status: "error", fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    const teacher = await requireCurrentTeacher();
    await createStudent(classId, teacher.id, parsed.data);
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Thêm học sinh thất bại" };
  }

  revalidatePath(`/lop-hoc/${classId}/hoc-sinh`);
  return { status: "success", message: "Đã thêm học sinh" };
}

export async function updateStudentAction(
  classId: string,
  studentId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseStudentForm(formData);
  if (!parsed.success) {
    return { status: "error", fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    const teacher = await requireCurrentTeacher();
    await updateStudent(studentId, teacher.id, parsed.data);
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Cập nhật học sinh thất bại" };
  }

  revalidatePath(`/lop-hoc/${classId}/hoc-sinh`);
  return { status: "success", message: "Đã lưu thay đổi" };
}

export async function deleteStudentAction(
  classId: string,
  studentId: string,
): Promise<ActionState> {
  try {
    const teacher = await requireCurrentTeacher();
    await deleteStudent(studentId, teacher.id);
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Xóa học sinh thất bại" };
  }

  revalidatePath(`/lop-hoc/${classId}/hoc-sinh`);
  return { status: "success", message: "Đã xóa học sinh" };
}
